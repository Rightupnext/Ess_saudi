import React from 'react';
import { useLanguage } from '../context/LanguageContext';

const LanguageSwitcher = ({ className = '' }) => {
  const { language, changeLanguage } = useLanguage();

  const toggleLanguage = () => {
    const nextLang = language === 'ar' ? 'en' : 'ar';
    changeLanguage(nextLang);
  };

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      aria-label={language === 'ar' ? 'Switch to English' : 'التحويل إلى العربية'}
      title={language === 'ar' ? 'Switch to English' : 'التحويل إلى العربية'}
      className={`bg-[#2d4ea8] hover:bg-[#155CFB] text-white text-[11px] sm:text-xs font-bold px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg shadow-sm transition-all duration-200 inline-flex items-center gap-1.5 sm:gap-2 cursor-pointer active:scale-95 select-none shrink-0 border border-transparent hover:shadow-md ${className}`}
    >
      <svg
        className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 text-white/90"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" strokeWidth="2" />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"
        />
      </svg>
      <span className="tracking-wide uppercase inline-flex items-center gap-1">
        <span className={language === 'en' ? 'font-extrabold underline underline-offset-2' : 'font-medium opacity-85'}>EN</span>
        <span className="opacity-60 text-[10px]">/</span>
        <span className={`${language === 'ar' ? 'font-extrabold underline underline-offset-2' : 'font-medium opacity-85'} font-arabic normal-case`}>العربية</span>
      </span>
    </button>
  );
};

export default LanguageSwitcher;
