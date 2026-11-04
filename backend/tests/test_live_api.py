import os
import sys
import asyncio
from pathlib import Path

# Add backend directory to sys.path
backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from httpx import AsyncClient, ASGITransport
from app.main import app

async def main():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://testserver") as client:
        # Test 1: GET /api/home with lang=ar
        res = await client.get("/api/home?lang=ar")
        print("Status code:", res.status_code)
        print("Content-Language:", res.headers.get("content-language"))
        try:
            data = res.json()
            hero_slide = data.get("data", {}).get("hero", {}).get("slides", [{}])[0]
            print("Hero Tagline:", hero_slide.get("tagline"))
            print("Hero Title:", hero_slide.get("title"))
        except Exception as e:
            print("JSON parse error:", e)

        # Test 2: GET /api/systems/header with lang=ar
        res2 = await client.get("/api/systems/header?lang=ar")
        print("\nSystems Header status:", res2.status_code)
        try:
            data2 = res2.json()
            print("Systems Header Data:", data2)
        except Exception as e:
            print("JSON parse error:", e)

if __name__ == "__main__":
    if sys.platform == "win32":
        sys.stdout.reconfigure(encoding="utf-8")
    asyncio.run(main())

