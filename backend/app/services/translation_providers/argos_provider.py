import html
import logging
from typing import List, Dict, Any, Optional
from .base import BaseTranslationProvider

logger = logging.getLogger("argos_provider")

class ArgosTranslationProvider(BaseTranslationProvider):
    """
    Offline open-source machine translation provider powered by Argos Translate.
    Executes 100% locally on the host machine without external API calls, cloud accounts, or keys.
    Caches the translation model in memory to avoid repeated model loading.
    """

    def __init__(self, source_code: str = "en", target_code: str = "ar"):
        self.source_code = source_code
        self.target_code = target_code
        self._model = None
        self._is_loaded = False
        self._load_error = None
        self._load_model_if_available()

    def _load_model_if_available(self):
        """Attempts to load the installed language package safely once."""
        try:
            import argostranslate.translate
            installed_languages = argostranslate.translate.get_installed_languages()
            
            from_lang = next((l for l in installed_languages if l.code == self.source_code), None)
            to_lang = next((l for l in installed_languages if l.code == self.target_code), None)

            if not from_lang or not to_lang:
                self._is_loaded = False
                self._load_error = (
                    f"Argos Translate model for '{self.source_code}' to '{self.target_code}' is not installed. "
                    f"Please run: python -m app.utils.setup_argos"
                )
                logger.warning(self._load_error)
                return

            translation = from_lang.get_translation(to_lang)
            if translation is None:
                self._is_loaded = False
                self._load_error = (
                    f"No direct translation path found from '{self.source_code}' to '{self.target_code}'. "
                    f"Please run: python -m app.utils.setup_argos"
                )
                logger.warning(self._load_error)
                return

            self._model = translation
            self._is_loaded = True
            self._load_error = None
            logger.info(f"Argos Translate '{self.source_code}' -> '{self.target_code}' model loaded successfully.")

        except ImportError:
            self._is_loaded = False
            self._load_error = "argostranslate library is not installed in the python environment."
            logger.error(self._load_error)
        except Exception as e:
            self._is_loaded = False
            self._load_error = f"Error initializing Argos Translate: {str(e)}"
            logger.error(self._load_error)

    async def test_connection(self) -> Dict[str, Any]:
        """Test whether the Argos local translation model is loaded and working."""
        # Try reloading if previously failed (e.g., package was installed after startup)
        if not self._is_loaded:
            self._load_model_if_available()

        if not self._is_loaded or self._model is None:
            return {
                "success": False,
                "provider_name": "argos_offline",
                "engine": "Argos Translate (Offline)",
                "error": self._load_error or "Translation model not available."
            }

        try:
            sample_text = "Welcome to Essential Industrial Services"
            translated = self._model.translate(sample_text)
            return {
                "success": True,
                "provider_name": "argos_offline",
                "engine": "Argos Translate (Offline)",
                "sample_input": sample_text,
                "sample_output": translated
            }
        except Exception as e:
            return {
                "success": False,
                "provider_name": "argos_offline",
                "engine": "Argos Translate (Offline)",
                "error": str(e)
            }

    async def translate_batch(
        self, 
        texts: List[str], 
        source_lang: str = "en", 
        target_lang: str = "ar"
    ) -> List[str]:
        if not texts:
            return []

        # Ensure model is ready
        if not self._is_loaded or self._model is None:
            self._load_model_if_available()

        if not self._is_loaded or self._model is None:
            logger.warning(f"Translation requested but model is not ready: {self._load_error}. Returning original English texts.")
            return list(texts)

        results = []
        for text in texts:
            if not text or not text.strip():
                results.append(text)
                continue

            try:
                clean_input = html.unescape(text).strip()
                translated = self._model.translate(clean_input)
                results.append(translated.strip() if translated else text)
            except Exception as e:
                logger.error(f"Failed to translate string '{text[:30]}...': {e}")
                results.append(text)

        return results

