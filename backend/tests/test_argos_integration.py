import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
import asyncio
from app.services.translation_providers.argos_provider import ArgosTranslationProvider

async def test_argos_local_translation():
    print("Testing ArgosTranslationProvider directly...", flush=True)
    provider = ArgosTranslationProvider()
    print("Provider created...", flush=True)
    
    conn = await provider.test_connection()
    print("Connection test result:", conn)
    assert conn["success"] is True

    inputs = [
        "Engineering Ideas. Empowering Industries.",
        "Our Capabilities",
        "Explore Our Services",
        "Fire & Gas Systems"
    ]
    results = await provider.translate_batch(inputs, "en", "ar")
    print("\nBatch Translation Results:")
    for inp, out in zip(inputs, results):
        print(f"  [EN]: {inp}  -->  [AR]: {out}")
        assert out and len(out) > 0

    print("\nArgosTranslationProvider integration test PASSED successfully!")

if __name__ == "__main__":
    asyncio.run(test_argos_local_translation())

