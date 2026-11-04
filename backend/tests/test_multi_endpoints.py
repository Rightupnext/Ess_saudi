import sys
import asyncio
from pathlib import Path

backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from httpx import AsyncClient, ASGITransport
from app.main import app

async def test_endpoints():
    endpoints = [
        "/api/home?lang=ar",
        "/api/about/header?lang=ar",
        "/api/about/story?lang=ar",
        "/api/products/header?lang=ar",
        "/api/partners/header?lang=ar",
        "/api/systems/header?lang=ar",
        "/api/systems/overview?lang=ar",
        "/api/projects-services/header?lang=ar",
        "/api/capabilities/header?lang=ar",
        "/api/after-sales/header?lang=ar",
    ]

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://testserver") as client:
        for ep in endpoints:
            try:
                res = await client.get(ep)
                lang_hdr = res.headers.get("content-language")
                print(f"{ep} -> Status: {res.status_code}, Lang: {lang_hdr}")
                data = res.json()
                # Print a sample text field
                sample = str(data)[:100]
                print(f"   Sample: {sample}")
            except Exception as e:
                print(f"{ep} -> Error: {e}")

if __name__ == "__main__":
    if sys.platform == "win32":
        sys.stdout.reconfigure(encoding="utf-8")
    asyncio.run(test_endpoints())

