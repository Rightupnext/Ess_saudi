import React, { useEffect, useState } from 'react';
import { fetchAboutHeader } from '../services/aboutService';
import { useLanguage } from '../context/LanguageContext';

const DEFAULT_HEADER_EN = {
  title: 'About Us',
  subtitle: 'Learn more about our heritage and engineering capabilities.',
  bg_image_url: ''
};

const DEFAULT_HEADER_AR = {
  title: 'من نحن',
  subtitle: 'تعرف على إرثنا العريق وقدراتنا الهندسية المتقدمة.',
  bg_image_url: ''
};

const AboutHeaderBanner = ({ header: propHeader }) => {
  const { language, isRTL } = useLanguage();
  const defaultHeader = isRTL ? DEFAULT_HEADER_AR : DEFAULT_HEADER_EN;

  const [headerData, setHeaderData] = useState(() => {
    if (propHeader) {
      return {
        title: propHeader.title || defaultHeader.title,
        subtitle: propHeader.subtitle || defaultHeader.subtitle,
        bg_image_url: propHeader.bg_image_url || propHeader.image_url || propHeader.bg_image || '',
      };
    }
    return defaultHeader;
  });

  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const preloadImage = (url) => {
    if (!url) return;
    const img = new Image();
    img.src = url;
    if (img.complete) {
      setImageLoaded(true);
    } else {
      img.onload = () => setImageLoaded(true);
      img.onerror = () => setImageError(true);
    }
  };

  useEffect(() => {
    if (headerData.bg_image_url) {
      preloadImage(headerData.bg_image_url);
    }

    if (propHeader) {
      setHeaderData({
        title: propHeader.title || defaultHeader.title,
        subtitle: propHeader.subtitle || defaultHeader.subtitle,
        bg_image_url: propHeader.bg_image_url || propHeader.image_url || propHeader.bg_image || '',
      });
      return;
    }

    let isMounted = true;
    setHeaderData(defaultHeader);

    fetchAboutHeader()
      .then((res) => {
        if (!isMounted) return;

        const payload = res?.data || res || {};
        const rawImage = payload.bg_image_url || payload.image_url || payload.bg_image || '';
        const cleanedImage = typeof rawImage === 'string' ? rawImage.trim().replace(/^["']|["']$/g, '') : '';

        const freshData = {
          title: payload.title || defaultHeader.title,
          subtitle: payload.subtitle || defaultHeader.subtitle,
          bg_image_url: cleanedImage,
        };

        setHeaderData(freshData);

        if (cleanedImage) {
          preloadImage(cleanedImage);
        }
      })
      .catch((err) => {
        console.error('Error fetching About header section settings:', err);
      });

    return () => {
      isMounted = false;
    };
  }, [language, propHeader]);

  const hasValidImage = Boolean(headerData.bg_image_url) && !imageError;

  return (
    <section className="relative flex h-56 w-full items-center justify-center overflow-hidden bg-slate-950 font-sans text-white sm:h-72 lg:h-[441px]">
      {hasValidImage ? (
        <div className="absolute inset-0 z-0">
          <img
            key={headerData.bg_image_url}
            src={headerData.bg_image_url}
            alt="About Banner Background"
            onLoad={() => setImageLoaded(true)}
            onError={() => {
              console.warn('Failed to load background image:', headerData.bg_image_url);
              setImageError(true);
            }}
            className={`relative z-0 h-full w-full object-cover object-center transition-opacity duration-300 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
          <div className="absolute inset-0 z-10 bg-slate-950/40" />
        </div>
      ) : (
        <div className="absolute inset-0 z-0 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900" />
      )}

      <div className="relative z-20 mx-auto max-w-4xl space-y-3 px-6 text-center">
        <h1 className="text-3xl font-black uppercase tracking-tight text-white drop-shadow-lg sm:text-5xl">
          {headerData.title}
        </h1>
        {headerData.subtitle && (
          <p className={`w-full text-justify text-slate-200 whitespace-pre-line break-words [text-justify:inter-word] ${
            isRTL ? '[text-align-last:right]' : '[text-align-last:left]'
          }`}>
            {headerData.subtitle}
          </p>
        )}
      </div>
    </section>
  );
};

export default AboutHeaderBanner;
