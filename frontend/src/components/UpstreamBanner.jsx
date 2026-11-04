import React, { useState, useEffect } from 'react';
import { fetchUpstreamInstrumentationBanner } from '../services/api';

// Banner height per screen size (shared by the loader and the banner)
const BANNER_HEIGHT_CLASS = 'min-h-[224px] sm:min-h-[288px] lg:min-h-[441px]';

const UpstreamBanner = () => {
  const [data, setData] = useState({
    title: 'Upstream Instrumentation (Water Cut Meters)',
    subtitle: 'Precision Real-Time Water Cut & Multiphase Measurement Solutions',
    bg_image_url: '',
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBannerData();
  }, []);

  const loadBannerData = async () => {
    try {
      setLoading(true);
      const res = await fetchUpstreamInstrumentationBanner();
      const content = res?.data?.data || res?.data || res;
      if (content) {
        setData((prev) => ({ ...prev, ...content }));
      }
    } catch (err) {
      console.error('Failed to load Upstream Instrumentation banner section:', err);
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
      {/* BACKGROUND IMAGE OVERLAY */}
      {data.bg_image_url && data.bg_image_url.trim() !== '' ? (
        <div className="absolute inset-0 z-0">
          <img
            src={data.bg_image_url}
            alt={data.title}
            className="h-full w-full object-cover object-center opacity-80"
          />
        </div>
      ) : (
        <div className="absolute inset-0 z-0" />
      )}

      {/* CENTERED TEXT CONTENT */}
      <div className="relative z-10 mx-auto w-full max-w-5xl px-4 py-10 text-center sm:px-6 sm:py-12 lg:py-16">
        <h1 className="break-words text-2xl font-extrabold leading-tight tracking-tight text-white drop-shadow-md sm:text-4xl md:text-5xl lg:text-6xl">
          {data.title}
        </h1>
        {data.subtitle && (
          <p className="mt-2 text-xs font-medium leading-relaxed text-gray-200 drop-shadow-sm sm:mt-3 sm:text-sm md:text-base lg:text-lg">
            {data.subtitle}
          </p>
        )}
      </div>
    </div>
  );
};

export default UpstreamBanner;