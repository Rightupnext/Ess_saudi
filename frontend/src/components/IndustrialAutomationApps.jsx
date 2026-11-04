import React, { useState, useEffect, useRef } from 'react';
import { fetchIndustrialAutomationApplications } from '../services/SystemsSolutions';

const STAGGER_MS = 120;
const VISIBLE_THRESHOLD = 0.2;

// Keyframes live here so no tailwind.config change is needed.
// Animations are switched off for users who prefer reduced motion.
const ANIMATION_CSS = `
  @keyframes apps-fade-up {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes apps-line-grow {
    from { transform: scaleX(0); }
    to   { transform: scaleX(1); }
  }

  .apps-title { animation: apps-fade-up 0.7s ease-out both; }
  .apps-line  { animation: apps-line-grow 0.7s ease-out 0.3s both; transform-origin: center; }
  .apps-item  { animation: apps-fade-up 0.6s ease-out both; }

  @media (prefers-reduced-motion: reduce) {
    .apps-title, .apps-line, .apps-item {
      animation: none !important;
      opacity: 1 !important;
    }
  }
`;

const IndustrialAutomationApps = () => {
  const [data, setData] = useState({
    title: 'Key Applications',
    applications_list: [
      'Process control automation using PLC and SCADA platforms',
      'Safety instrumented systems (SIS) for emergency shutdown (ESD) and fire & gas applications',
      'SIL-rated logic solvers and control panels',
      'Remote monitoring and telemetry for pipeline and gathering facilities',
      'Plant-wide control system integration and migration/upgrade projects',
    ],
  });

  const [loading, setLoading] = useState(true);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    loadApplicationsData();
  }, []);

  const loadApplicationsData = async () => {
    try {
      setLoading(true);
      const res = await fetchIndustrialAutomationApplications();
      const content = res?.data?.data || res?.data || res;
      if (content) {
        setData((prev) => ({ ...prev, ...content }));
      }
    } catch (err) {
      console.error('Failed to load Industrial Automation applications:', err);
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
          <p className="mt-2 animate-pulse text-xs font-semibold">Loading applications...</p>
        </div>
      </div>
    );
  }

  const items = data.applications_list || [];

  return (
    <section
      ref={sectionRef}
      className="w-full overflow-hidden bg-white px-4 py-10 font-sans text-slate-800 sm:px-6 sm:py-14 md:px-12 lg:px-20 lg:py-16"
    >
      <style>{ANIMATION_CSS}</style>

      <div className="mx-auto max-w-6xl space-y-8 sm:space-y-10 lg:space-y-12">
        {/* CENTERED TITLE */}
        <div className="text-center">
          <h2
            className={`break-words text-3xl font-extrabold leading-tight tracking-tight text-[#0a192f] sm:text-4xl md:text-5xl lg:text-6xl ${
              isVisible ? 'apps-title' : 'opacity-0'
            }`}
          >
            {data.title}
          </h2>
          <span
            className={`mx-auto mt-3 block h-1 w-16 rounded-full bg-[#1b439b] sm:mt-4 sm:w-20 ${
              isVisible ? 'apps-line' : 'scale-x-0'
            }`}
          />
        </div>

        {/* TWO-COLUMN LIST GRID */}
        <div className="grid grid-cols-1 gap-3 sm:gap-5 md:grid-cols-2">
          {items.map((item, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-[#1b439b]/30 hover:bg-white hover:shadow-lg sm:gap-4 sm:p-5 ${
                isVisible ? 'apps-item' : 'opacity-0'
              }`}
              style={{ animationDelay: `${400 + idx * STAGGER_MS}ms` }}
            >
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1b439b] text-white sm:h-7 sm:w-7">
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-3.5 w-3.5 sm:h-4 sm:w-4"
                  aria-hidden="true"
                >
                  <path d="M4 10.5l4 4 8-9" />
                </svg>
              </span>
              <p className="min-w-0 break-words text-sm font-medium leading-relaxed text-slate-700 sm:text-base md:text-lg">
                {item}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default IndustrialAutomationApps;