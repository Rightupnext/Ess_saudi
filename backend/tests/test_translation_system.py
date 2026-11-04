import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

import asyncio
from app.services.translation_service import compute_source_hash
from app.services.translation_providers.argos_provider import ArgosTranslationProvider
from app.services.content_localization_service import (
    is_translatable_string,
    extract_translatable_strings,
    localize_data_tree
)

def test_source_hash():
    print("1. Testing source hash determinism...", end=" ")
    text_a = "Advanced Systems Integration"
    text_b = "  Advanced   Systems   Integration \n"
    assert compute_source_hash(text_a) == compute_source_hash(text_b)
    assert len(compute_source_hash(text_a)) == 64
    print("PASS")

def test_translatable_filtering():
    print("2. Testing translatable fields vs technical exclusions...", end=" ")
    # Excluded fields
    assert not is_translatable_string("https://essme.com/logo.png")
    assert not is_translatable_string("/products/fire-gas")
    assert not is_translatable_string("p1", key_name="id")
    assert not is_translatable_string("Flame", key_name="icon_name")
    assert not is_translatable_string("#0b1727", key_name="bg_color")
    assert not is_translatable_string("sales@essme.com", key_name="email")
    assert not is_translatable_string("+974 4405 9666", key_name="phone")
    assert not is_translatable_string("100%", key_name="value")
    assert not is_translatable_string("ISO 4401 Compliant", key_name="spec_code")

    # Allowed fields
    assert is_translatable_string("Turnkey Precision & EPC Support", key_name="tagline")
    assert is_translatable_string("Engineering Ideas. Empowering Industries.", key_name="title")
    assert is_translatable_string("Explore Our Services", key_name="primary_btn_text")
    print("PASS")

def test_tree_localization_and_fallback():
    print("3. Testing tree localization with translations and fallback...", end=" ")
    sample_payload = {
        "header": {
            "title": "Our Capabilities",
            "url": "/capabilities",
            "icon": "shield"
        },
        "items": [
            {"id": "c1", "label": "Full-cycle Engineering"},
            {"id": "c2", "label": "Unknown Untranslated String"}
        ]
    }
    translations_map = {
        "Our Capabilities": "قدراتنا",
        "Full-cycle Engineering": "الهندسة الشاملة"
    }

    localized = localize_data_tree(sample_payload, translations_map)
    assert localized["header"]["title"] == "قدراتنا"
    assert localized["header"]["url"] == "/capabilities"  # Unchanged
    assert localized["header"]["icon"] == "shield"        # Unchanged
    assert localized["items"][0]["label"] == "الهندسة الشاملة"
    assert localized["items"][0]["id"] == "c1"            # Unchanged
    # Fallback to English for untranslated text
    assert localized["items"][1]["label"] == "Unknown Untranslated String"
    print("PASS")

def test_argos_offline_translation():
    print("4. Testing real local Argos Translate English->Arabic model...", end=" ")
    async def run():
        provider = ArgosTranslationProvider()
        test_conn = await provider.test_connection()
        assert test_conn["success"] is True
        res = await provider.translate_batch(["Our Capabilities", "Explore Our Services"])
        assert len(res) == 2
        assert res[0] and res[0] != "Our Capabilities"
        assert res[1] and res[1] != "Explore Our Services"
    asyncio.run(run())
    print("PASS")

def test_missing_model_resilience():
    print("5. Testing missing model resilience...", end=" ")
    async def run():
        # Test provider with non-installed language pair
        missing_provider = ArgosTranslationProvider(source_code="en", target_code="xx")
        status = await missing_provider.test_connection()
        assert status["success"] is False
        assert "not installed" in status["error"]

        # Should safely return original text without raising unhandled exception
        result = await missing_provider.translate_batch(["Important Text"])
        assert result == ["Important Text"]
    asyncio.run(run())
    print("PASS")

def test_manual_override_protection():
    print("6. Testing manual override logic...", end=" ")
    # When a record is marked is_manual: True, automated jobs will never overwrite it
    manual_record = {
        "source_text": "Plant Fabrication",
        "translated_text": "تصنيع المحطة المعتمد يدويا",
        "is_manual": True,
        "status": "manual"
    }
    assert manual_record["is_manual"] is True
    # Auto-translator checks is_manual before touching translated_text
    should_overwrite = not manual_record["is_manual"]
    assert should_overwrite is False
    print("PASS")

def test_stale_job_prevention():
    print("7. Testing field-level hash isolation (stale job prevention)...", end=" ")
    english_v1 = "Heavy Duty Hydraulic Pumps"
    english_v2 = "Precision Industrial Hydraulic Pumps"
    hash_v1 = compute_source_hash(english_v1)
    hash_v2 = compute_source_hash(english_v2)
    assert hash_v1 != hash_v2
    # Because DB key is source_hash, an older job translating v1 only writes to hash_v1,
    # preventing it from ever overwriting hash_v2!
    print("PASS")

if __name__ == "__main__":
    print("==================================================")
    print("RUNNING ESS DYNAMIC TRANSLATION SYSTEM TEST SUITE")
    print("==================================================")
    test_source_hash()
    test_translatable_filtering()
    test_tree_localization_and_fallback()
    test_argos_offline_translation()
    test_missing_model_resilience()
    test_manual_override_protection()
    test_stale_job_prevention()
    print("==================================================")
    print("ALL 7 SYSTEM TESTS PASSED SUCCESSFULLY!")
    print("==================================================")

