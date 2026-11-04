import React, { useEffect, useState } from 'react';
import { fetchProductsPage } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

const ProductHero = ({ header: propHeader }) => {
  const { language, isRTL } = useLanguage();

  const defaultTitle = isRTL ? 'المنتجات الصناعية' : 'PRODUCTS';
  const defaultSubtitle = isRTL
    ? 'استكشف أجهزتنا ومعداتنا الهندسية المعتمدة وفق أعلى معايير الجودة العالمية'
    : 'Explore Our Industrial Grade Hardware & Equipment';

  const [headerData, setHeaderData] = useState(() => ({
    title: propHeader?.title || defaultTitle,
    subtitle: propHeader?.subtitle || defaultSubtitle,
    bg_image:
      propHeader?.bg_image ||
      propHeader?.bg_image_url ||
      propHeader?.bg_url ||
      propHeader?.image_url ||
      propHeader?.image ||
      '',
    bg_color: propHeader?.bg_color || '#0b1727',
  }));

  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (propHeader) {
      const img =
        propHeader.bg_image ||
        propHeader.bg_image_url ||
        propHeader.bg_url ||
        propHeader.image_url ||
        propHeader.image ||
        '';

      setHeaderData({
        title: propHeader.title || defaultTitle,
        subtitle: propHeader.subtitle || defaultSubtitle,
        bg_image: typeof img === 'string' ? img.trim().replace(/^["']|["']$/g, '') : '',
        bg_color: propHeader.bg_color || '#0b1727',
      });
      return;
    }

    let isMounted = true;
    setHeaderData((prev) => ({
      ...prev,
      title: defaultTitle,
      subtitle: defaultSubtitle,
    }));

    fetchProductsPage()
      .then((res) => {
        if (!isMounted) return;

        const payload = res?.data?.data || res?.data || res || {};
        const header = payload.header || {};

        const rawImage =
          header.bg_image ||
          header.bg_image_url ||
          header.bg_url ||
          header.image_url ||
          header.image ||
          '';

        const cleanedImage =
          typeof rawImage === 'string'
            ? rawImage.trim().replace(/^["']|["']$/g, '')
            : '';

        setHeaderData({
          title: header.title || defaultTitle,
          subtitle: header.subtitle || defaultSubtitle,
          bg_image: cleanedImage,
          bg_color: header.bg_color || '#0b1727',
        });
        setImageError(false);
      })
      .catch((err) => {
        console.error('Failed to load ProductHero data:', err);
      });

    return () => {
      isMounted = false;
    };
  }, [language, propHeader]);

  const hasValidImage = Boolean(headerData.bg_image) && !imageError;

  return (
    <section
      className="relative flex h-56 w-full items-center justify-center overflow-hidden font-sans text-center text-white transition-colors duration-500 sm:h-72 lg:h-[441px]"
      style={{ backgroundColor: headerData.bg_color }}
    >
      {hasValidImage ? (
        <div className="absolute inset-0 z-0">
          <img
            key={headerData.bg_image}
            src={headerData.bg_image}
            alt="Products Hero Banner"
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageError(true)}
            className={`h-full w-full object-cover object-center transition-opacity duration-500 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
          <div className="absolute inset-0 bg-slate-950/40" />
        </div>
      ) : (
        <div className="absolute inset-0 z-0 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900" />
      )}

      <div className="relative z-10 mx-auto max-w-4xl space-y-3 px-6 text-center">
        <h1 className="text-3xl font-black uppercase tracking-tight text-white drop-shadow-md sm:text-5xl">
          {headerData.title}
        </h1>
        {headerData.subtitle && (
          <p className="mx-auto max-w-2xl text-sm font-medium text-slate-200 drop-shadow-xs sm:text-base">
            {headerData.subtitle}
          </p>
        )}
      </div>
    </section>
  );
};

export default ProductHero;
