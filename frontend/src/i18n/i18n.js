import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import enTranslation from '../locales/en.json';
import arTranslation from '../locales/ar.json';

const resources = {
  en: { translation: enTranslation },
  ar: { translation: arTranslation }
};

const initialLang = localStorage.getItem('ess_language') || 'en';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    lng: initialLang,
    fallbackLng: 'en',
    supportedLngs: ['en', 'ar'],
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'ess_language',
      caches: ['localStorage']
    },
    interpolation: {
      escapeValue: false // React already escapes values
    }
  });

// Set document direction and language code based on current language
// Admin panel is strictly excluded from RTL to preserve LTR layout conventions
export const updateDocumentDirection = (lng) => {
  const isAdmin = typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');
  const isRTL = !isAdmin && lng === 'ar';
  document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
  document.documentElement.lang = isRTL ? 'ar' : 'en';
  if (isRTL) {
    document.body.classList.add('rtl-active');
  } else {
    document.body.classList.remove('rtl-active');
  }
};

// Apply on startup
updateDocumentDirection(i18n.language || initialLang);

// Listen to language change
i18n.on('languageChanged', (lng) => {
  localStorage.setItem('ess_language', lng);
  updateDocumentDirection(lng);
});

export default i18n;

