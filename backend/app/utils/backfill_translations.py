"""
backfill_translations.py — Safe, Resumable Database Backfill Script.

Features:
- Supports --dry-run mode (scans without modifying DB).
- Processes existing records in batches (--batch-size N).
- Skips already-translated current records (source-hash deduplication).
- Preserves manual admin overrides.
- Records failures gracefully without breaking.
- Can be safely resumed at any time after an interruption.
- 100% non-destructive: only upserts into content_translations collection.

Usage:
    python -m app.utils.backfill_translations [--dry-run] [--batch-size 25] [--force]
"""

import sys
import asyncio
import argparse
import logging
from datetime import datetime, timezone
from typing import List, Set, Dict, Any
from app.config.database import db, client, DB_NAME
from app.services.translation_service import (
    translation_service, 
    compute_source_hash, 
    TRANSLATIONS_COLLECTION
)
from app.services.content_localization_service import extract_translatable_strings

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("backfill_translations")

async def run_resumable_backfill(dry_run: bool = False, batch_size: int = 25, force: bool = False):
    logger.info(f"Starting resumable backfill on database '{DB_NAME}' (dry_run={dry_run}, batch_size={batch_size}, force={force})...")

    # 1. Verify DB connection
    try:
        await asyncio.wait_for(client.admin.command("ping"), timeout=8.0)
        collections = await db.list_collection_names()
    except Exception as e:
        logger.error(f"Cannot connect or list collections in MongoDB: {e}. Please check MONGODB_URI.")
        return

    content_collections = [
        c for c in collections 
        if c.endswith("_page") or c in (
            "home_page", "products_page", "partners_page", 
            "contact_page", "site_settings", "footer"
        )
    ]
    logger.info(f"Discovered {len(content_collections)} content collections to inspect.")

    # 2. Extract all unique translatable English strings
    all_extracted_strings: Set[str] = set()
    total_docs = 0

    for col in content_collections:
        c_count = 0
        async for doc in db[col].find():
            c_count += 1
            strings = extract_translatable_strings(doc)
            all_extracted_strings.update(strings)
        total_docs += c_count

    unique_strings = [s for s in all_extracted_strings if s and s.strip()]
    logger.info(f"Scanned {total_docs} documents across {len(content_collections)} collections. Found {len(unique_strings)} unique translatable strings.")

    if not unique_strings:
        logger.info("No translatable content found in database.")
        return

    # 3. Resume Check: Filter out already current translations using batch query
    text_by_hash = {compute_source_hash(text): text for text in unique_strings}
    all_hashes = list(text_by_hash.keys())
    
    existing_docs = {}
    # Batch query existing documents in chunks of 500
    for h_idx in range(0, len(all_hashes), 500):
        h_chunk = all_hashes[h_idx : h_idx + 500]
        async for doc in db[TRANSLATIONS_COLLECTION].find({"_id": {"$in": h_chunk}}):
            existing_docs[doc["_id"]] = doc

    pending_strings: List[str] = []
    already_current = 0
    manual_overrides = 0

    for s_hash, text in text_by_hash.items():
        doc = existing_docs.get(s_hash)
        if doc and not force:
            if doc.get("is_manual"):
                manual_overrides += 1
                continue
            if doc.get("status") == "completed" and doc.get("translated_text"):
                already_current += 1
                continue
        pending_strings.append(text)

    logger.info(f"Translation Status:")
    logger.info(f"  - Already Current: {already_current}")
    logger.info(f"  - Protected Manual Overrides: {manual_overrides}")
    logger.info(f"  - Pending / Needing Translation: {len(pending_strings)}")

    if dry_run:
        logger.info("DRY-RUN COMPLETE: No changes were written to MongoDB.")
        return

    if not pending_strings:
        logger.info("All translations are already up-to-date. Nothing to translate!")
        return

    # 4. Batch Processing with Argos Translate
    logger.info(f"Processing {len(pending_strings)} strings in batches of {batch_size}...")
    success_count = 0
    fail_count = 0

    for i in range(0, len(pending_strings), batch_size):
        batch = pending_strings[i : i + batch_size]
        logger.info(f"Processing batch {i // batch_size + 1} ({len(batch)} items)...")

        try:
            results = await translation_service.translate_batch_and_save(
                batch,
                source_lang="en",
                target_lang="ar",
                force_refresh=force
            )
            for orig, translated in results.items():
                if translated and translated != orig:
                    success_count += 1
                else:
                    fail_count += 1
        except Exception as e:
            logger.error(f"Batch {i // batch_size + 1} encountered an error: {e}")
            fail_count += len(batch)

    logger.info("==================================================")
    logger.info(f"Backfill Completed Summary:")
    logger.info(f"  - Total strings: {len(unique_strings)}")
    logger.info(f"  - Previously current: {already_current}")
    logger.info(f"  - Newly translated: {success_count}")
    logger.info(f"  - Failures / Untranslated: {fail_count}")
    logger.info("==================================================")

def main():
    parser = argparse.ArgumentParser(description="Resumable translation backfill for ESS database")
    parser.add_argument("--dry-run", action="store_true", help="Scan and report without modifying database")
    parser.add_argument("--batch-size", type=int, default=25, help="Number of strings per batch")
    parser.add_argument("--force", action="store_true", help="Force re-translation of existing non-manual items")
    args = parser.parse_args()

    asyncio.run(run_resumable_backfill(
        dry_run=args.dry_run, 
        batch_size=args.batch_size, 
        force=args.force
    ))

if __name__ == "__main__":
    main()
