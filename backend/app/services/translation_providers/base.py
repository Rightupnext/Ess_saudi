from abc import ABC, abstractmethod
from typing import List, Dict, Any, Optional

class BaseTranslationProvider(ABC):
    """
    Abstract base class for all machine translation providers.
    Supports single and batch translations with error handling and status checks.
    """
    
    @abstractmethod
    async def translate_batch(
        self, 
        texts: List[str], 
        source_lang: str = "en", 
        target_lang: str = "ar"
    ) -> List[str]:
        """
        Translate a batch of text strings from source_lang to target_lang.
        Must return a list of translated strings matching the input length.
        If a string cannot be translated, the original string should be preserved.
        """
        pass

    @abstractmethod
    async def test_connection(self) -> Dict[str, Any]:
        """
        Verify that the provider API credentials and endpoint are working.
        Returns a dict with 'success', 'provider_name', and optional 'message' or 'error'.
        """
        pass
