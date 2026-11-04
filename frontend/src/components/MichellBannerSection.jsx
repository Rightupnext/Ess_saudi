import React, { useState, useEffect } from 'react';
import { fetchMichellBanner } from '../services/api';

// Banner height per screen size (shared by the loader and the banner)
const BANNER_HEIGHT_CLASS = 'min-h-[224px] sm:min-h-[288px] lg:min-h-[441px]';

const MichellBannerSection = () => {
  const [data, setData] = useState({
    title: 'Moisture & Dew Point Measurement Instruments',
    subtitle: 'Precision Moisture & Trace Gas Analysis Solutions',
    bg_image_url: '',
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBannerData();
  }, []);

  const loadBannerData = async () => {
    try {
      setLoading(true);
      const res = await fetchMichellBanner();
      const content = res?.data?.data || res?.data || res;
      if (content) {
        setData((prev) => ({ ...prev, ...content }));
      }
    } catch (err) {
      console.error('Failed to load Michell banner section:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={`flex ${BANNER_HEIGHT_CLASS} w-full items-center justify-center bg-[#081b2c] text-white`}>
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-white border-r-transparent"></div>
          <p className="mt-2 text-sm text-gray-300">Loading banner...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative flex ${BANNER_HEIGHT_CLASS} w-full items-center justify-center overflow-hidden bg-[#081b2c] font-sans`}>
      {/* Background Image Layer */}
      {data.bg_image_url && data.bg_image_url.trim() !== '' && (
        <div className="absolute inset-0 z-0">
          <img
            src={data.bg_image_url}
            alt={data.title}
            className="h-full w-full object-cover opacity-80"
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="relative z-10 flex w-full flex-col items-center justify-center px-4 py-10 text-center sm:px-6 sm:py-12 lg:py-16">
        <h1 className="max-w-5xl break-words text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl md:text-5xl lg:text-6xl">
          {data.title}
        </h1>
        {data.subtitle && (
          <p className="mt-2 max-w-3xl text-xs font-medium leading-relaxed text-gray-300 sm:mt-3 sm:text-sm md:text-base lg:text-lg">
            {data.subtitle}
          </p>
        )}
      </div>
    </div>
  );
};

export default MichellBannerSection;