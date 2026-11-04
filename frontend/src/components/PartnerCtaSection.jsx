import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchPartnersPage } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

const PartnerCtaSection = ({ cta: ctaProp }) => {
  const { language, isRTL } = useLanguage();
  const [ctaData, setCtaData] = useState(ctaProp || null);

  useEffect(() => {
    if (ctaProp) {
      setCtaData(ctaProp);
      return;
    }

    fetchPartnersPage()
      .then((res) => {
        const payload = res?.data?.data || res?.data || res || {};
        if (payload.cta) {
          setCtaData(payload.cta);
        }
      })
      .catch((err) => console.error('Error fetching CTA section in component:', err));
  }, [language, ctaProp]);

  const defaultHeading = isRTL ? 'هل تحتاج إلى مساعدة؟ تواصل معنا اليوم' : "Need Any Help? Let's Talk";
  const defaultButtonText = isRTL ? 'أرسل استفسارك الآن' : "ENQUIRY NOW";

  const heading = ctaData?.heading || defaultHeading;
  const buttonText = ctaData?.button_text || defaultButtonText;
  const buttonLink = ctaData?.button_link || "/contact";
  
  const bgImageUrl = 
    ctaData?.bg_image_url || 
    ctaData?.image_url || 
    ctaData?.bg_url || 
    ctaData?.bg_image || 
    "";

  const isExternal = buttonLink.startsWith('http://') || buttonLink.startsWith('https://');

  const buttonClass = "inline-block bg-white hover:bg-[#155CFB] hover:text-white text-slate-900 text-xs sm:text-sm font-black tracking-wider uppercase px-8 py-3.5 rounded-full shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-300";

  return (
    <section className="relative w-full py-16 sm:py-20 overflow-hidden bg-slate-900 border-t border-b border-slate-800/60">
      {bgImageUrl && (
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-40 transition-opacity duration-300 pointer-events-none"
          style={{ backgroundImage: `url("${bgImageUrl}")` }}
        />
      )}

      <div className="relative z-10 max-w-4xl mx-auto px-6 text-center space-y-6">
        <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight drop-shadow-md">
          {heading}
        </h2>

        <div>
          {isExternal ? (
            <a
              href={buttonLink}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass}
            >
              {buttonText}
            </a>
          ) : (
            <Link
              to={buttonLink}
              className={buttonClass}
            >
              {buttonText}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
};

export default PartnerCtaSection;
