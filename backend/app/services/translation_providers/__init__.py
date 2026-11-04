import os
import logging
from typing import Optional
from .base import BaseTranslationProvider
from .argos_provider import ArgosTranslationProvider
from .mock_provider import MockTranslationProvider

logger = logging.getLogger("translation_provider")

def get_translation_provider(provider_type: Optional[str] = None) -> BaseTranslationProvider:
    """
    Factory function for translation providers.
    Uses Argos Translate offline local engine by default.
    Supports Mock provider for testing.
    Cloud providers (Gemini, OpenAI, Google cloud) are strictly disabled per project requirements.
    """
    provider_name = (provider_type or os.getenv("TRANSLATION_PROVIDER", "argos")).strip().lower()

    if provider_name == "mock":
        logger.info("Using MockTranslationProvider for testing.")
        return MockTranslationProvider()

    logger.info("Using offline ArgosTranslationProvider.")
    return ArgosTranslationProvider()
