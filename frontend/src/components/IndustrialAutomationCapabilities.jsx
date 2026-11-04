import React, { useState, useEffect, useRef } from 'react';
import { fetchIndustrialAutomationCapabilities } from '../services/SystemsSolutions';

const STAGGER_MS = 100;
const PILLS_START_MS = 250;
const VISIBLE_THRESHOLD = 0.15;

// Keyframes live here so no tailwind.config change is needed.
// Animations are switched off for users who prefer reduced motion.
const ANIMATION_CSS = `
  @keyframes cap-fade-up {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes cap-slide-left {
    from { opacity: 0; transform: translateX(-32px); }
    to   { opacity: 1; transform: translateX(0); }
  }
  @keyframes cap-pop {
    from { opacity: 0; transform: scale(0.8); }
    to   { opacity: 1; transform: scale(1); }
  }
  @keyframes cap-line-grow {
    from { transform: scaleX(0); }
    to   { transform: scaleX(1); }
  }

  .cap-industries-title { animation: cap-slide-left 0.7s ease-out both; }
  .cap-pill             { animation: cap-pop 0.5s ease-out both; }
  .cap-why-title        { animation: cap-fade-up 0.7s ease-out 0.5s both; }
  .cap-line             { animation: cap-line-grow 0.7s ease-out 0.9s both; transform-origin: center; }
  .cap-why-text         { animation: cap-fade-up 0.7s ease-out 1s both; }

  @media (prefers-reduced-motion: reduce) {
    .cap-industries-title, .cap-pill, .cap-why-title,
    .cap-line, .cap-why-text {
      animation: none !important;
      opacity: 1 !important;
    }
  }
`;

const IndustrialAutomationCapabilities = () => {
  const [data, setData] = useState({
    industries_title: 'Industries served',
    industries_list: [
      'Oil & Gas',
      'Petrochemical',
      'Power Generation',
      'Water & Utilities',
    ],
    why_title: 'Why ESS Saudi',
    why_description:
      'ESS Saudi supplies automation and SIL-rated control system hardware from internationally certified manufacturers, and offers local system integration, panel engineering, and commissioning support for control and safety system projects.',
  });

  const [loading, setLoading] = useState(true);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    loadCapabilitiesData();
  }, []);

  const loadCapabilitiesData = async () => {
    try {
      setLoading(true);
      const res = await fetchIndustrialAutomationCapabilities();
      const content = res?.data?.data || res?.data || res;
      if (content) {
        setData((prev) => ({ ...prev, ...content }));
      }
    } catch (err) {
      console.error('Failed to load Industrial Automation capabilities:', err);
    } finally {
      setLoading(false);
    }
  };

  // Play the animation when the section scrolls into view (once)
  useEffect(() => {
    if (loading) return undefined;
    const node = sectionRef.current;
    if (!node) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: VISIBLE_THRESHOLD }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [loading]);

  if (loading) {
    return (
      <div className="flex h-40 w-full items-center justify-center bg-white text-slate-700 sm:h-48">
        <div className="text-center">
          <div className="inline-block h-6 w-6 animate-spin rounded-full border-4 border-solid border-[#1b439b] border-r-transparent"></div>
          <p className="mt-2 animate-pulse text-xs font-semibold">Loading capabilities...</p>
        </div>
      </div>
    );
  }

  return (
    <section ref={sectionRef} className="w-full overflow-hidden font-sans">
      <style>{ANIMATION_CSS}</style>

      {/* TOP GREY BANNER: INDUSTRIES SERVED */}
      <div className="w-full bg-[#e8ecef] px-4 py-8 sm:px-6 sm:py-10 md:px-12 lg:px-20 lg:py-12">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-center gap-5 sm:gap-8 md:flex-row md:justify-between">
          <h2
            className={`break-words text-center text-2xl font-black text-slate-900 sm:text-3xl md:text-left md:text-4xl ${
              isVisible ? 'cap-industries-title' : 'opacity-0'
            }`}
          >
            {data.industries_title}
          </h2>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4">
            {data.industries_list &&
              data.industries_list.map((industry, idx) => (
                <span
                  key={idx}
                  className={`max-w-full cursor-default break-words rounded-full bg-white px-4 py-2 text-center text-xs font-bold text-slate-800 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:bg-[#1b439b] hover:text-white hover:shadow-lg sm:px-7 sm:py-3 sm:text-sm md:text-base ${
                    isVisible ? 'cap-pill' : 'opacity-0'
                  }`}
                  style={{ animationDelay: `${PILLS_START_MS + idx * STAGGER_MS}ms` }}
                >
                  {industry}
                </span>
              ))}
          </div>
        </div>
      </div>

      {/* BOTTOM WHITE SECTION: WHY ESS SAUDI */}
      <div className="w-full bg-white px-4 py-10 text-center sm:px-6 sm:py-14 md:px-12 lg:px-20 lg:py-20">
        <div className="mx-auto max-w-4xl space-y-4 sm:space-y-6">
          <h2
            className={`break-words text-3xl font-black leading-tight text-slate-900 sm:text-4xl md:text-5xl lg:text-6xl ${
              isVisible ? 'cap-why-title' : 'opacity-0'
            }`}
          >
            {data.why_title}
          </h2>

          <span
            className={`mx-auto block h-1 w-16 rounded-full bg-[#1b439b] sm:w-20 ${
              isVisible ? 'cap-line' : 'scale-x-0'
            }`}
          />

          <p
            className={`mx-auto max-w-3xl break-words text-justify text-sm leading-relaxed text-slate-600 [hyphens:auto] [text-align-last:left] [text-justify:inter-word] sm:text-base md:text-lg md:leading-loose ${
              isVisible ? 'cap-why-text' : 'opacity-0'
            }`}
          >
            {data.why_description}
          </p>
        </div>
      </div>
    </section>
  );
};

export default IndustrialAutomationCapabilities;