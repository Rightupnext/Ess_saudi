"""
setup_argos.py — Official setup and package installer for Argos Translate (Offline).
Installs the English-to-Arabic language model package locally on the machine.
Run via:
    python -m app.utils.setup_argos
"""

import sys
import logging

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("argos_setup")

def install_english_to_arabic_model():
    try:
        import argostranslate.package
        import argostranslate.translate
    except ImportError:
        logger.error("argostranslate is not installed. Please run: pip install argostranslate")
        sys.exit(1)

    logger.info("Checking installed Argos Translate language packages...")
    installed_languages = argostranslate.translate.get_installed_languages()
    en_lang = next((l for l in installed_languages if l.code == "en"), None)
    ar_lang = next((l for l in installed_languages if l.code == "ar"), None)

    if en_lang and ar_lang:
        trans = en_lang.get_translation(ar_lang)
        if trans:
            logger.info("English-to-Arabic language package is ALREADY installed and operational!")
            sample = "Welcome to Essential Industrial Services"
            res = trans.translate(sample)
            logger.info(f"Verification test: '{sample}' ➔ '{res}'")
            return

    logger.info("English-to-Arabic package not found. Updating package index from Argos repository...")
    try:
        argostranslate.package.update_package_index()
    except Exception as e:
        logger.error(f"Failed to update package index: {e}")
        sys.exit(1)

    available_packages = argostranslate.package.get_available_packages()
    target_package = next(
        (pkg for pkg in available_packages if pkg.from_code == "en" and pkg.to_code == "ar"),
        None
    )

    if not target_package:
        logger.error("English-to-Arabic ('en' -> 'ar') package not found in available packages index.")
        sys.exit(1)

    logger.info(f"Downloading '{target_package.package_version}' package for {target_package.from_code} ➔ {target_package.to_code}...")
    download_path = target_package.download()

    logger.info(f"Installing package from '{download_path}'...")
    argostranslate.package.install_from_path(download_path)

    # Re-verify
    installed_languages = argostranslate.translate.get_installed_languages()
    en_lang = next((l for l in installed_languages if l.code == "en"), None)
    ar_lang = next((l for l in installed_languages if l.code == "ar"), None)

    if en_lang and ar_lang:
        trans = en_lang.get_translation(ar_lang)
        if trans:
            sample = "Welcome to Essential Industrial Services"
            res = trans.translate(sample)
            logger.info("==================================================")
            logger.info("Argos Translate English-to-Arabic model successfully installed!")
            logger.info(f"Sample translation: '{sample}' ➔ '{res}'")
            logger.info("Offline translations are now ready for backend API usage.")
            logger.info("==================================================")
            return

    logger.error("Installation finished but translation model could not be verified.")

if __name__ == "__main__":
    install_english_to_arabic_model()

