from typing import List, Dict, Any
from .base import BaseTranslationProvider

class MockTranslationProvider(BaseTranslationProvider):
    """
    Mock translation provider for testing and offline environments.
    Appends Arabic script or returns deterministic translated mock data.
    """

    SAMPLE_DICTIONARY = {
        "Home": "الرئيسية",
        "About Us": "من نحن",
        "Products": "المنتجات",
        "Services": "الخدمات",
        "Solutions": "الحلول",
        "Partners": "الشركاء",
        "Contact Us": "اتصل بنا",
        "Our Capabilities": "قدراتنا",
        "Explore Our Services": "استكشف خدماتنا",
        "Engineering Ideas. Empowering Industries.": "أفكار هندسية. تمكين الصناعات.",
        "WELCOME TO ESSENTIAL INDUSTRIAL SERVICES.": "مرحبًا بكم في خدمات الأنظمة الأساسية.",
    }

    async def test_connection(self) -> Dict[str, Any]:
        return {
            "success": True,
            "provider_name": "mock",
            "message": "Mock provider active."
        }

    async def translate_batch(
        self, 
        texts: List[str], 
        source_lang: str = "en", 
        target_lang: str = "ar"
    ) -> List[str]:
        results = []
        for t in texts:
            if not t or not t.strip():
                results.append(t)
            elif t in self.SAMPLE_DICTIONARY:
                results.append(self.SAMPLE_DICTIONARY[t])
            else:
                # Prepend an Arabic marker or prefix for demonstration
                results.append(f"[{target_lang.upper()}] {t}")
        return results
