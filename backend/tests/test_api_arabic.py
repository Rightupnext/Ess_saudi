import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

import asyncio
from app.services.translation_service import translation_service
from app.services.content_localization_service import localize_response_payload

async def test_localization_payload():
    sample_api_response = {
        "success": True,
        "data": {
            "title": "Engineering Ideas. Empowering Industries.",
            "description": "Industrial manufacturing, and plant optimization engineered to accelerate scale throughput and operational safety.",
            "primary_btn_text": "Explore Our Services",
            "stats": [
                {"label": "Years Experience", "value": "75+"},
                {"label": "Projects Completed", "value": "50K+"}
            ]
        }
    }

    print("Original API Payload:", sample_api_response)
    print("\nLocalizing to Arabic ('ar')...")
    
    localized = await localize_response_payload(sample_api_response, target_lang="ar")
    print("\nLocalized API Payload:")
    import json
    print(json.dumps(localized, ensure_ascii=False, indent=2))

if __name__ == "__main__":
    asyncio.run(test_localization_payload())

