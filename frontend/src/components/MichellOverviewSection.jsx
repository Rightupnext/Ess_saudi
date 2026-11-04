import React, { useState, useEffect } from 'react';
import { fetchMichellOverview } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

const PARAGRAPH_CLASS =
  'text-justify [text-justify:inter-word] [hyphens:none]';

const PARAGRAPH_TEXT_SIZE = 'text-base md:text-lg';

const NAV_BUTTON_CLASS =
  'absolute top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-600 shadow-lg backdrop-blur-sm transition-all duration-300 hover:scale-110 hover:border-sky-600 hover:bg-white hover:text-sky-700 focus:outline-none active:scale-95';

// Right panel wrapper (extra left padding keeps content clear of the slanted edge)
const GRAY_PANEL_CLASS =
  'relative flex flex-1 flex-col items-center justify-center self-stretch p-8 lg:p-10 lg:pl-28';

// Arabic: panel is on the left, so extra padding goes on the right (slanted edge side)
const GRAY_PANEL_CLASS_RTL =
  'relative flex flex-1 flex-col items-center justify-center self-stretch p-8 lg:p-10 lg:pr-28';

// Single slanted edge: top starts further right, bottom starts at the left
const EDGE_CLIP = 'lg:[clip-path:polygon(120px_0,100%_0,100%_100%,0_100%)]';

// Arabic: mirrored slanted edge (on the right side of the left panel)
const EDGE_CLIP_RTL =
  'lg:[clip-path:polygon(0_0,calc(100%_-_120px)_0,100%_100%,0_100%)]';

// Text column padding (padding on the side facing the image panel)
const TEXT_COLUMN_CLASS = 'flex flex-1 items-center p-6 md:p-10 lg:py-14 lg:pr-14';
const TEXT_COLUMN_CLASS_RTL = 'flex flex-1 items-center p-6 md:p-10 lg:py-14 lg:pl-14';

// Slide animation (SLIDE_MS must match SLIDE_DURATION)
const SLIDE_DURATION = 'duration-500';
const SLIDE_MS = 500;

// Auto-scroll interval (milliseconds)
const AUTO_SLIDE_MS = 5000;

const LOADING_TEXT_EN = 'Loading section...';
const LOADING_TEXT_AR = 'جارٍ التحميل...';

// Single gray panel background layer (extends toward the screen edge on the image side)
const PanelBackground = ({ isRTL }) => (
  <div
    className={`pointer-events-none absolute inset-y-0 left-0 right-0 bg-slate-100 ${
      isRTL ? `lg:-left-[50vw] ${EDGE_CLIP_RTL}` : `lg:-right-[50vw] ${EDGE_CLIP}`
    }`}
  />
);

const MichellOverviewSection = () => {
  const { language, isRTL } = useLanguage();

  const [data, setData] = useState({
    paragraph_1: '',
    paragraph_2: '',
    main_image_url: '',
    image_url: '',
    images: [],
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  // Turned off briefly when snapping from the cloned slide back to the real first slide
  const [withTransition, setWithTransition] = useState(true);

  // Reload whenever the language changes
  useEffect(() => {
    loadOverviewData();
  }, [language]);

  const totalImages = data.images?.length || 0;

  // Auto-scroll every 5 seconds (always moves forward; restarts on manual clicks)
  useEffect(() => {
    if (totalImages <= 1) return;
    if (currentIndex >= totalImages) return; // waiting to snap back to first

    const timer = setTimeout(() => {
      setCurrentIndex((prev) => prev + 1);
    }, AUTO_SLIDE_MS);

    return () => clearTimeout(timer);
  }, [currentIndex, totalImages]);

  // When the cloned first slide is reached, jump back to the real first slide without animation
  useEffect(() => {
    if (totalImages <= 1 || currentIndex !== totalImages) return;

    const snapTimer = setTimeout(() => {
      setWithTransition(false);
      setCurrentIndex(0);
    }, SLIDE_MS);

    return () => clearTimeout(snapTimer);
  }, [currentIndex, totalImages]);

  // Re-enable the slide animation right after the silent snap
  useEffect(() => {
    if (withTransition) return;

    let innerId;
    const outerId = requestAnimationFrame(() => {
      innerId = requestAnimationFrame(() => setWithTransition(true));
    });

    return () => {
      cancelAnimationFrame(outerId);
      if (innerId) cancelAnimationFrame(innerId);
    };
  }, [withTransition]);

  const loadOverviewData = async () => {
    try {
      setLoading(true);
      const res = await fetchMichellOverview();
      const content = res?.data?.data || res?.data || res;

      if (content) {
        // Collect all potential image sources into a unified gallery array
        const rawImages = content.images || [];
        let galleryImages = rawImages.map((img) =>
          typeof img === 'string' ? { url: img, caption: '' } : img
        );

        // Append legacy / single URL fields if they are missing from galleryImages
        const legacyUrls = [content.main_image_url, content.image_url].filter(
          (url) => url && url.trim() !== ''
        );

        legacyUrls.forEach((url) => {
          if (!galleryImages.some((img) => img.url === url)) {
            galleryImages.unshift({ url, caption: '' });
          }
        });

        setData({
          ...content,
          images: galleryImages,
        });

        setCurrentIndex(0);
      }
    } catch (err) {
      console.error('Failed to load Michell overview section:', err);
    } finally {
      setLoading(false);
    }
  };

  const imagesList = data.images || [];

  // Real index (the cloned slide counts as the first image)
  const activeIndex = imagesList.length > 0 ? currentIndex % imagesList.length : 0;

  const currentImageObj = imagesList[activeIndex] || {
    url: data.main_image_url || data.image_url || '',
    caption: '',
  };

  // Slides used by the sliding track (falls back to a single placeholder slide)
  const slides = imagesList.length > 0 ? imagesList : [currentImageObj];

  // Track slides: with 2+ images, a copy of the first slide is added at the end for the seamless loop
  const trackSlides = slides.length > 1 ? [...slides, slides[0]] : slides;

  // Next / Prev navigation functions
  const handlePrev = (e) => {
    if (e) e.stopPropagation();
    if (imagesList.length <= 1) return;
    setCurrentIndex((prev) => (prev === 0 ? imagesList.length - 1 : prev - 1));
  };

  const handleNext = (e) => {
    if (e) e.stopPropagation();
    if (imagesList.length <= 1) return;
    setCurrentIndex((prev) => (prev >= imagesList.length ? prev : prev + 1));
  };

  // Paragraph alignment follows the language direction
  const paragraphClass = `${PARAGRAPH_CLASS} ${
    isRTL ? '[text-align-last:right]' : '[text-align-last:left]'
  }`;

  if (loading) {
    return (
      <div className="flex h-64 w-full items-center justify-center bg-white text-black">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-slate-800 border-r-transparent"></div>
          <p className="mt-2 text-sm text-gray-600">
            {isRTL ? LOADING_TEXT_AR : LOADING_TEXT_EN}
          </p>
        </div>
      </div>
    );
  }

  return (
    // Section stays dir="ltr" so the slider offset works the same in both languages.
    // In Arabic, lg:flex-row-reverse puts the text on the right and the image on the left.
    <section
      dir="ltr"
      className="relative w-full overflow-hidden bg-white font-sans text-slate-700"
    >
      <div
        className={`mx-auto flex min-h-[500px] w-full max-w-7xl flex-col ${
          isRTL ? 'lg:flex-row-reverse' : 'lg:flex-row'
        }`}
      >

        {/* TEXT CONTENT (right in Arabic, left in English) */}
        <div className={isRTL ? TEXT_COLUMN_CLASS_RTL : TEXT_COLUMN_CLASS}>
          {/* dir here puts the accent line on the right side in Arabic */}
          <div dir={isRTL ? 'rtl' : 'ltr'} className="flex w-full gap-6">

            {/* Thin accent line */}
            <div className="hidden w-[3px] shrink-0 bg-sky-700 sm:block" />

            <div
              lang={isRTL ? 'ar' : 'en'}
              dir={isRTL ? 'rtl' : 'ltr'}
              className={`space-y-5 leading-relaxed text-slate-600 md:leading-[1.8] ${PARAGRAPH_TEXT_SIZE}`}
            >
              {data.paragraph_1 && (
                <p className={paragraphClass}>{data.paragraph_1}</p>
              )}
              {data.paragraph_2 && (
                <p className={paragraphClass}>{data.paragraph_2}</p>
              )}
            </div>
          </div>
        </div>

        {/* SLANTED GRAY PANEL + SLIDING IMAGE (left in Arabic, right in English) */}
        <div className={isRTL ? GRAY_PANEL_CLASS_RTL : GRAY_PANEL_CLASS}>

          <PanelBackground isRTL={isRTL} />

          {/* IMAGE STAGE (no z-index here, so the image can blend into the gray panel) */}
          <div className="relative h-72 w-full max-w-lg md:h-96">

            {/* LEFT NAVIGATION ARROW */}
            {imagesList.length > 1 && (
              <button
                type="button"
                onClick={handlePrev}
                // className={`${NAV_BUTTON_CLASS} -left-5`}
                aria-label="Previous Image"
              >
                {/* <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg> */}
              </button>
            )}

            {/* SLIDING VIEWPORT */}
            <div className="h-full w-full overflow-hidden">
              <div
                className={`relative flex h-full ease-in-out motion-reduce:transition-none ${
                  withTransition ? `transition-[left] ${SLIDE_DURATION}` : 'transition-none'
                }`}
                style={{ left: `-${currentIndex * 100}%` }}
              >
                {trackSlides.map((img, idx) => (
                  <div
                    key={idx}
                    className="flex h-full w-full shrink-0 items-center justify-center p-2"
                  >
                    {img.url ? (
                      <img
                        src={img.url}
                        alt={`Michell Product View ${(idx % slides.length) + 1}`}
                        className="max-h-[95%] max-w-[95%] object-contain mix-blend-multiply transition-all duration-300"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-slate-400">
                        <span className="text-5xl">💧</span>
                        <span className="mt-2 text-xs font-semibold uppercase tracking-wider">
                          Michell Instruments
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT NAVIGATION ARROW */}
            {imagesList.length > 1 && (
              <button
                type="button"
                onClick={handleNext}
                // className={`${NAV_BUTTON_CLASS} -right-5`}
                aria-label="Next Image"
              >
                {/* <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg> */}
              </button>
            )}
          </div>

          {/* THUMBNAILS */}
          {imagesList.length > 1 && (
            <div className="relative mt-8 flex items-center justify-center gap-6">
              {imagesList.map((img, idx) => {
                const isActive = activeIndex === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={`Show image ${idx + 1}`}
                    className="group flex cursor-pointer flex-col items-center gap-2 focus:outline-none"
                  >
                    <span
                      className={`block h-14 w-14 overflow-hidden rounded-md border bg-white/40 p-1 backdrop-blur-sm transition-all duration-300 ${
                        isActive
                          ? 'scale-110 border-sky-600 opacity-100 shadow-sm'
                          : 'border-transparent opacity-50 group-hover:scale-105 group-hover:opacity-100'
                      }`}
                    >
                      <img
                        src={img.url}
                        alt={`Thumbnail ${idx + 1}`}
                        className="h-full w-full object-contain mix-blend-multiply"
                      />
                    </span>
                    {/* Active Indicator */}
                    <span
                      className={`h-[3px] rounded-full bg-sky-700 transition-all duration-300 ${
                        isActive ? 'w-8 opacity-100' : 'w-0 opacity-0'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          )}

        </div>
      </div>
    </section>
  );
};

export default MichellOverviewSection;