import React, { createContext, useContext, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { updateDocumentDirection } from '../i18n/i18n';

const LanguageContext = createContext({
  language: 'en',
  isRTL: false,
  changeLanguage: () => {},
  t: (key) => key
});

export const LanguageProvider = ({ children }) => {
  const { i18n, t } = useTranslation();
  const [currentLang, setCurrentLang] = useState(i18n.language || 'en');

  useEffect(() => {
    const handleLangChange = (lng) => {
      setCurrentLang(lng);
      updateDocumentDirection(lng);
    };

    i18n.on('languageChanged', handleLangChange);
    return () => {
      i18n.off('languageChanged', handleLangChange);
    };
  }, [i18n]);

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    setCurrentLang(lng);
    localStorage.setItem('ess_language', lng);
    updateDocumentDirection(lng);
  };

  const isRTL = currentLang === 'ar';

  return (
    <LanguageContext.Provider
      value={{
        language: currentLang,
        isRTL,
        changeLanguage,
        t
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
export default LanguageContext;

