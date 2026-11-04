import re
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, HTTPException, Depends, Query, status
from pydantic import BaseModel
from app.config.database import db
from app.services.translation_service import (
    translation_service, 
    TRANSLATIONS_COLLECTION,
    compute_source_hash
)
from app.services.content_localization_service import extract_translatable_strings
from app.utils.auth import get_current_admin_user

router = APIRouter(prefix="/api/translations", tags=["Translations Management API"])

class TranslationUpdateRequest(BaseModel):
    translated_text: str

class TranslationItem(BaseModel):
    source_hash: str
    source_text: str
    target_lang: str = "ar"
    translated_text: str
    status: str
    is_manual: bool = False
    updated_at: Optional[Any] = None

@router.get("/stats")
async def get_translation_stats():
    """Fetch summary statistics of translations."""
    try:
        total = await db[TRANSLATIONS_COLLECTION].count_documents({})
        completed = await db[TRANSLATIONS_COLLECTION].count_documents({"status": "completed"})
        manual = await db[TRANSLATIONS_COLLECTION].count_documents({"is_manual": True})
        failed = await db[TRANSLATIONS_COLLECTION].count_documents({"status": "failed"})

        provider_info = await translation_service.provider.test_connection()

        return {
            "success": True,
            "data": {
                "total": total,
                "completed": completed,
                "manual_approved": manual,
                "failed": failed,
                "provider": provider_info
            }
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch translation stats: {str(e)}"
        )

@router.get("")
@router.get("/")
async def list_translations(
    search: Optional[str] = Query(None, description="Search by English or Arabic text"),
    filter_status: Optional[str] = Query(None, alias="status", description="Filter by status (completed, manual, failed)"),
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=200),
):
    """Admin/Public endpoint: Browse and search all translations."""
    try:
        query: Dict[str, Any] = {}
        if filter_status:
            if filter_status == "manual":
                query["is_manual"] = True
            else:
                query["status"] = filter_status

        if search and search.strip():
            escaped = re.escape(search.strip())
            query["$or"] = [
                {"source_text": {"$regex": escaped, "$options": "i"}},
                {"translated_text": {"$regex": escaped, "$options": "i"}}
            ]

        total_items = await db[TRANSLATIONS_COLLECTION].count_documents(query)
        skip = (page - 1) * limit
        cursor = db[TRANSLATIONS_COLLECTION].find(query).sort("updated_at", -1).skip(skip).limit(limit)

        items = []
        async for doc in cursor:
            doc.pop("_id", None)
            items.append(doc)

        return {
            "success": True,
            "total": total_items,
            "page": page,
            "limit": limit,
            "pages": (total_items + limit - 1) // limit if total_items > 0 else 1,
            "data": items
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to list translations: {str(e)}"
        )

@router.put("/{source_hash}")
async def update_translation(
    source_hash: str,
    payload: TranslationUpdateRequest,
    current_admin: dict = Depends(get_current_admin_user)
):
    """Admin endpoint: Manually edit and approve an Arabic translation."""
    try:
        doc = await db[TRANSLATIONS_COLLECTION].find_one({"_id": source_hash})
        if not doc:
            raise HTTPException(status_code=404, detail="Translation record not found.")

        source_text = doc.get("source_text", "")
        updated_doc = await translation_service.save_manual_translation(
            source_text=source_text,
            translated_text=payload.translated_text
        )

        return {
            "success": True,
            "message": "Translation updated and approved manually.",
            "data": updated_doc
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update translation: {str(e)}"
        )

@router.post("/sync")
async def sync_all_content_translations(
    force_refresh: bool = Query(False, description="Whether to re-translate existing automated entries"),
    current_admin: dict = Depends(get_current_admin_user)
):
    """
    Admin endpoint: Scan the entire MongoDB database across all page collections,
    extract all unique English text, and automatically generate Arabic translations.
    """
    try:
        collections = await db.list_collection_names()
        page_collections = [c for c in collections if c.endswith("_page") or c in ("home_page", "products_page", "partners_page", "contact_page", "site_settings")]

        all_strings = set()
        for col_name in page_collections:
            async for doc in db[col_name].find():
                strings = extract_translatable_strings(doc)
                all_strings.update(strings)

        string_list = [s for s in all_strings if s and s.strip()]
        logger_count = len(string_list)

        results = await translation_service.translate_batch_and_save(
            string_list,
            source_lang="en",
            target_lang="ar",
            force_refresh=force_refresh
        )

        return {
            "success": True,
            "message": f"Scanned {len(page_collections)} collections. Synchronized {logger_count} unique strings.",
            "total_strings_processed": logger_count,
            "translated_count": len(results)
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to synchronize database translations: {str(e)}"
        )

@router.post("/test")
async def test_provider(current_admin: dict = Depends(get_current_admin_user)):
    """Admin endpoint: Test connectivity to the active translation provider."""
    res = await translation_service.provider.test_connection()
    return {"success": True, "provider_status": res}
