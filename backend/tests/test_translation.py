import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
import asyncio
from app.services.translation_service import (
    compute_source_hash,
    TranslationService
)
from app.services.translation_providers.mock_provider import MockTranslationProvider
from app.services.content_localization_service import (
    is_translatable_string,
    extract_translatable_strings,
    localize_data_tree
)

def test_source_hash_deterministic():
    text1 = "Engineering Ideas. Empowering Industries."
    text2 = "  Engineering   Ideas. Empowering Industries. \n"
    h1 = compute_source_hash(text1)
    h2 = compute_source_hash(text2)
    assert h1 == h2
    assert len(h1) == 64  # SHA256 length

def test_is_translatable_string():
    # Should NOT be translated
    assert not is_translatable_string("https://example.com/logo.png")
    assert not is_translatable_string("/products/pumps")
    assert not is_translatable_string("p1", key_name="id")
    assert not is_translatable_string("#0b1727", key_name="bg_color")
    assert not is_translatable_string("sales@essme.com", key_name="email")
    assert not is_translatable_string("+974 4405 9666", key_name="phone")
    assert not is_translatable_string("100%", key_name="value")

    # SHOULD be translated
    assert is_translatable_string("Engineering Ideas", key_name="title")
    assert is_translatable_string("Turnkey Services and EPC support", key_name="description")
    assert is_translatable_string("Explore Our Services", key_name="btn_text")

def test_extract_translatable_strings():
    data = {
        "id": "item-123",
        "title": "Industrial Automation",
        "image_url": "https://essme.com/photo.jpg",
        "nested": {
            "description": "High performance valve controls",
            "btn_url": "/valves"
        },
        "tags": ["Precision", "Turnkey", "EPC Support"]
    }

    strings = extract_translatable_strings(data)
    assert "Industrial Automation" in strings
    assert "High performance valve controls" in strings
    assert "Precision" in strings
    assert "item-123" not in strings
    assert "https://essme.com/photo.jpg" not in strings
    assert "/valves" not in strings

def test_localize_data_tree():
    data = {
        "title": "Industrial Automation",
        "url": "/automation",
        "items": [
            {"label": "Precision", "icon": "wrench"}
        ]
    }
    mapping = {
        "Industrial Automation": "الأتمتة الصناعية",
        "Precision": "الدقة"
    }
    localized = localize_data_tree(data, mapping)
    assert localized["title"] == "الأتمتة الصناعية"
    assert localized["url"] == "/automation"  # Unchanged
    assert localized["items"][0]["label"] == "الدقة"
    assert localized["items"][0]["icon"] == "wrench"  # Unchanged

def test_mock_provider_translation():
    async def run():
        provider = MockTranslationProvider()
        res = await provider.translate_batch(["Home", "About Us", "Contact Us"])
        assert res == ["الرئيسية", "من نحن", "اتصل بنا"]
    asyncio.run(run())

if __name__ == "__main__":
    test_source_hash_deterministic()
    test_is_translatable_string()
    test_extract_translatable_strings()
    test_localize_data_tree()
    test_mock_provider_translation()
    print("All backend translation unit tests passed successfully!")
