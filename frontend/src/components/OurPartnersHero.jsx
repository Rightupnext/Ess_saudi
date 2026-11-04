import React, { useEffect, useState } from 'react';
import { fetchPartnersPage } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

const DEFAULT_HEADER_AR = {
  title: 'شركاؤنا العالميون',
  subtitle: 'نتعاون مع نخبة من رواد الصناعة والتكنولوجيا العالمية',
  bg_image_url: '',
};

const DEFAULT_HEADER = {
  title: 'Our Partners',
  subtitle: 'Collaborating with Global Industry Leaders',
  bg_image_url: '',
};

const OurPartnersHero = () => {
  const { language, isRTL } = useLanguage();
  const defaultHeader = isRTL ? DEFAULT_HEADER_AR : DEFAULT_HEADER;
  const [header, setHeader] = useState(defaultHeader);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setHeader(defaultHeader);

    fetchPartnersPage()
      .then((res) => {
        if (!isMounted) return;
        const payload = res?.data?.data || res?.data || res || {};
        if (payload.header) {
          setHeader({
            title: payload.header.title || defaultHeader.title,
            subtitle: payload.header.subtitle || defaultHeader.subtitle,
            bg_image_url: payload.header.bg_image_url || payload.header.image_url || '',
          });
        }
      })
      .catch((err) => console.error('Error fetching Partners hero content:', err))
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [language]);

  if (loading) {
    return (
      <div className="w-full h-56 sm:h-72 lg:h-[441px] bg-[#0d131f] flex items-center justify-center text-slate-500 text-xs font-semibold">
        {isRTL ? 'جاري التحميل...' : 'Loading Partners Hero...'}
      </div>
    );
  }

  return (
    <section className="relative w-full bg-[#1e283b] h-56 sm:h-72 lg:h-[441px] flex items-center justify-center overflow-hidden border-b border-slate-800">
      {header.bg_image_url ? (
        <div className="absolute inset-0 z-0">
          <img
            src={header.bg_image_url}
            alt="Partners Hero Background"
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 " />
        </div>
      ) : (
        <div className="absolute inset-0 z-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:24px_24px] opacity-20" />
      )}

      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto space-y-3">
        <h1 className="text-3xl sm:text-5xl font-black uppercase text-white tracking-wider drop-shadow-md">
          {header.title}
        </h1>
        {header.subtitle && (
          <p className="text-slate-300 text-sm sm:text-base font-medium max-w-2xl mx-auto leading-relaxed">
            {header.subtitle}
          </p>
        )}
      </div>
    </section>
  );
};

export default OurPartnersHero;
