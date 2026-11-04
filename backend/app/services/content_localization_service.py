import re
import copy
from typing import Any, Dict, List, Set, Tuple
from app.services.translation_service import translation_service

# Keys that should NEVER be translated (technical identifiers, urls, icons, etc.)
EXCLUDED_KEYS = {
    "_id", "id", "icon", "icon_name", "icon_url", "image", "image_url", 
    "bg_image", "bg_image_url", "bg_url", "logo", "logo_url",
    "url", "link", "link_url", "btn_url", "primary_btn_url", "secondary_btn_url",
    "details_url", "website_url", "button_link", "href", "path",
    "color", "bg_color", "text_color",
    "type", "key", "section", "spec_code", "sku",
    "email", "phone", "auto_play", "interval_seconds", "created_at", "updated_at",
    "token", "jwt", "password", "hash", "salt"
}

# Regex to detect URLs, file extensions, emails, hex colors, pure numbers
URL_PATTERN = re.compile(r"^(https?://|/|\.\./|mailto:|tel:)", re.IGNORECASE)
IMAGE_EXT_PATTERN = re.compile(r"\.(png|jpg|jpeg|svg|webp|gif|ico|bmp)(\?.*)?$", re.IGNORECASE)
HEX_COLOR_PATTERN = re.compile(r"^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$")
EMAIL_PATTERN = re.compile(r"^[\w\.-]+@[\w\.-]+\.\w+$")
NUMERIC_ONLY_PATTERN = re.compile(r"^[\d\s\+\-\%\.,/:;]+$")

def is_translatable_string(val: Any, key_name: str = "") -> bool:
    """Determine if a string is user-facing translatable natural language text."""
    if not isinstance(val, str):
        return False
    
    text = val.strip()
    if not text:
        return False

    if key_name and key_name.lower() in EXCLUDED_KEYS:
        return False

    # Check against non-translatable patterns
    if URL_PATTERN.search(text):
        return False
    if IMAGE_EXT_PATTERN.search(text):
        return False
    if HEX_COLOR_PATTERN.match(text):
        return False
    if EMAIL_PATTERN.match(text):
        return False
    if NUMERIC_ONLY_PATTERN.match(text):
        return False

    # Skip single word keys / slugs
    if text.startswith("http") or text.startswith("/"):
        return False

    return True

def extract_translatable_strings(data: Any, parent_key: str = "") -> Set[str]:
    """Recursively extract all unique translatable English strings from any payload."""
    strings: Set[str] = set()

    if isinstance(data, dict):
        for k, v in data.items():
            if k in EXCLUDED_KEYS:
                continue
            if is_translatable_string(v, k):
                strings.add(v.strip())
            elif isinstance(v, (dict, list)):
                strings.update(extract_translatable_strings(v, k))

    elif isinstance(data, list):
        for item in data:
            if is_translatable_string(item, parent_key):
                strings.add(item.strip())
            elif isinstance(item, (dict, list)):
                strings.update(extract_translatable_strings(item, parent_key))

    return strings

def localize_data_tree(data: Any, translations_map: Dict[str, str], parent_key: str = "") -> Any:
    """Recursively replace translatable strings with their translation from translations_map."""
    if isinstance(data, dict):
        new_dict = {}
        for k, v in data.items():
            if k in EXCLUDED_KEYS:
                new_dict[k] = v
            elif is_translatable_string(v, k):
                clean_v = v.strip()
                new_dict[k] = translations_map.get(clean_v, v)
            elif isinstance(v, (dict, list)):
                new_dict[k] = localize_data_tree(v, translations_map, k)
            else:
                new_dict[k] = v
        return new_dict

    elif isinstance(data, list):
        new_list = []
        for item in data:
            if is_translatable_string(item, parent_key):
                clean_item = item.strip()
                new_list.append(translations_map.get(clean_item, item))
            elif isinstance(item, (dict, list)):
                new_list.append(localize_data_tree(item, translations_map, parent_key))
            else:
                new_list.append(item)
        return new_list

    elif is_translatable_string(data, parent_key):
        return translations_map.get(data.strip(), data)

    return data

async def localize_response_payload(payload: Any, target_lang: str = "ar") -> Any:
    """
    Take an API response payload (dict or list), extract translatable texts,
    look up Arabic translations, and return the localized payload.
    """
    if target_lang == "en" or not payload:
        return payload

    texts = list(extract_translatable_strings(payload))
    if not texts:
        return payload

    # Batch translate or fetch cached translations
    translations_map = await translation_service.translate_batch_and_save(
        texts, 
        source_lang="en", 
        target_lang=target_lang
    )

    return localize_data_tree(payload, translations_map)
