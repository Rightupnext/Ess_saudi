import hashlib
import logging
from datetime import datetime, timezone
from typing import List, Dict, Optional, Any, Set
from app.config.database import db
from app.services.translation_providers import get_translation_provider

logger = logging.getLogger("translation_service")

TRANSLATIONS_COLLECTION = "content_translations"

def compute_source_hash(text: str) -> str:
    """Compute a deterministic SHA-256 hash of normalized text."""
    normalized = " ".join(text.strip().split())
    return hashlib.sha256(normalized.encode("utf-8")).hexdigest()

class TranslationService:
    def __init__(self):
        self._provider = None
        self._memory_cache: Dict[str, str] = {}  # hash -> arabic_text
        self._manual_set: Set[str] = set()       # hashes that are manual overrides

    @property
    def provider(self):
        if self._provider is None:
            self._provider = get_translation_provider()
        return self._provider

    def set_provider(self, provider):
        """Allow dynamic switching or injection of translation provider."""
        self._provider = provider

    async def initialize_cache(self):
        """Warm up in-memory cache from MongoDB on startup."""
        try:
            cursor = db[TRANSLATIONS_COLLECTION].find({"target_lang": "ar"})
            count = 0
            async for doc in cursor:
                s_hash = doc.get("source_hash") or doc.get("_id")
                trans_text = doc.get("translated_text")
                if s_hash and trans_text:
                    self._memory_cache[s_hash] = trans_text
                    if doc.get("is_manual"):
                        self._manual_set.add(s_hash)
                    count += 1
            logger.info(f"Loaded {count} translations into in-memory cache.")
        except Exception as e:
            logger.warning(f"Could not warm up translation cache from DB: {e}")

    async def get_translation_by_hash(self, source_hash: str) -> Optional[str]:
        """Fetch translation from in-memory cache or DB by source hash."""
        if source_hash in self._memory_cache:
            return self._memory_cache[source_hash]

        try:
            doc = await db[TRANSLATIONS_COLLECTION].find_one({"_id": source_hash})
            if doc and doc.get("translated_text"):
                trans = doc["translated_text"]
                self._memory_cache[source_hash] = trans
                if doc.get("is_manual"):
                    self._manual_set.add(source_hash)
                return trans
        except Exception as e:
            logger.error(f"Error reading translation from DB: {e}")

        return None

    async def get_translation_for_text(self, text: str) -> Optional[str]:
        """Fetch Arabic translation for an English string."""
        if not text or not text.strip():
            return text
        s_hash = compute_source_hash(text)
        return await self.get_translation_by_hash(s_hash)

    async def translate_batch_and_save(
        self, 
        texts: List[str], 
        source_lang: str = "en", 
        target_lang: str = "ar",
        force_refresh: bool = False
    ) -> Dict[str, str]:
        """
        Translate a list of English strings to Arabic.
        Only translates strings that are not cached or whose source hash has changed.
        Preserves manually approved translations unless force_refresh is explicitly set.
        """
        results: Dict[str, str] = {}
        missing_indices: List[int] = []
        missing_texts: List[str] = []
        missing_hashes: List[str] = []

        now = datetime.now(timezone.utc)

        # 1. Check existing translations
        for idx, text in enumerate(texts):
            clean = text.strip()
            if not clean:
                results[text] = text
                continue

            s_hash = compute_source_hash(clean)

            # Check memory cache first
            if not force_refresh and s_hash in self._memory_cache:
                results[text] = self._memory_cache[s_hash]
                continue

            # Check DB
            try:
                doc = await db[TRANSLATIONS_COLLECTION].find_one({"_id": s_hash})
                if doc and doc.get("translated_text"):
                    # If manually approved, never overwrite unless force_refresh
                    if doc.get("is_manual") and not force_refresh:
                        trans = doc["translated_text"]
                        self._memory_cache[s_hash] = trans
                        self._manual_set.add(s_hash)
                        results[text] = trans
                        continue

                    if not force_refresh and doc.get("status") == "completed":
                        trans = doc["translated_text"]
                        self._memory_cache[s_hash] = trans
                        results[text] = trans
                        continue
            except Exception as e:
                logger.warning(f"Error querying translation DB for {s_hash}: {e}")

            # Needs translation
            missing_indices.append(idx)
            missing_texts.append(clean)
            missing_hashes.append(s_hash)

        # 2. Call Translation Provider for missing items
        if missing_texts:
            logger.info(f"Translating batch of {len(missing_texts)} strings via {self.provider.__class__.__name__}")
            try:
                translated_batch = await self.provider.translate_batch(
                    missing_texts, 
                    source_lang=source_lang, 
                    target_lang=target_lang
                )

                for orig_text, s_hash, trans_text in zip(missing_texts, missing_hashes, translated_batch):
                    cleaned_trans = trans_text.strip() if trans_text else orig_text
                    results[orig_text] = cleaned_trans
                    self._memory_cache[s_hash] = cleaned_trans

                    # Persist to MongoDB
                    try:
                        await db[TRANSLATIONS_COLLECTION].update_one(
                            {"_id": s_hash},
                            {
                                "$set": {
                                    "_id": s_hash,
                                    "source_hash": s_hash,
                                    "source_text": orig_text,
                                    "target_lang": target_lang,
                                    "translated_text": cleaned_trans,
                                    "status": "completed",
                                    "is_manual": False,
                                    "updated_at": now
                                },
                                "$setOnInsert": {
                                    "created_at": now
                                }
                            },
                            upsert=True
                        )
                    except Exception as db_err:
                        logger.error(f"Failed to save translation for '{orig_text[:30]}...': {db_err}")

            except Exception as e:
                logger.error(f"Translation provider failed for batch: {e}")
                # Record as failed or fall back to original
                for orig_text, s_hash in zip(missing_texts, missing_hashes):
                    results[orig_text] = orig_text
                    try:
                        await db[TRANSLATIONS_COLLECTION].update_one(
                            {"_id": s_hash},
                            {
                                "$set": {
                                    "_id": s_hash,
                                    "source_hash": s_hash,
                                    "source_text": orig_text,
                                    "target_lang": target_lang,
                                    "status": "failed",
                                    "last_error": str(e),
                                    "updated_at": now
                                },
                                "$setOnInsert": {
                                    "created_at": now
                                }
                            },
                            upsert=True
                        )
                    except Exception:
                        pass

        return results

    async def save_manual_translation(
        self, 
        source_text: str, 
        translated_text: str, 
        target_lang: str = "ar"
    ) -> Dict[str, Any]:
        """
        Manually edit/override an Arabic translation.
        Marks it as 'manual' and locks it from being overwritten by automated jobs.
        """
        clean_source = source_text.strip()
        clean_trans = translated_text.strip()
        s_hash = compute_source_hash(clean_source)
        now = datetime.now(timezone.utc)

        doc_data = {
            "_id": s_hash,
            "source_hash": s_hash,
            "source_text": clean_source,
            "target_lang": target_lang,
            "translated_text": clean_trans,
            "status": "manual",
            "is_manual": True,
            "updated_at": now
        }

        await db[TRANSLATIONS_COLLECTION].update_one(
            {"_id": s_hash},
            {"$set": doc_data, "$setOnInsert": {"created_at": now}},
            upsert=True
        )

        self._memory_cache[s_hash] = clean_trans
        self._manual_set.add(s_hash)

        return doc_data

# Singleton instance
translation_service = TranslationService()
