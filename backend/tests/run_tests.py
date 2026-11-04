import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

from tests.test_translation_system import (
    test_source_hash,
    test_translatable_filtering,
    test_tree_localization_and_fallback,
    test_argos_offline_translation,
    test_missing_model_resilience,
    test_manual_override_protection,
    test_stale_job_prevention
)

print("==================================================")
print("ESS DYNAMIC ARABIC TRANSLATION - COMPREHENSIVE SUITE")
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
