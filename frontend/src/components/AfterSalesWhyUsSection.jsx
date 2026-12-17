import React, { useEffect, useState, useRef } from 'react';
import { fetchAfterSalesWhyUs } from '../services/projectsServices';
import { useLanguage } from '../context/LanguageContext';

const STAGGER_MS = 100;
const PILLS_START_MS = 250;
const VISIBLE_THRESHOLD = 0.15;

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

const DEFAULT_WHY_US_AR = {
  industries_title: 'القطاعات المستفيدة',
  industries: ['النفط والغاز', 'البتروكيماويات', 'توليد الطاقة الكهربائية', 'المياه والمرافق العامة'],
  why_title: 'لماذا تختار خدماتنا؟',
  why_description:
    'بصفتنا الشريك المحلي المعتمد للعلامات التجارية العالمية للأجهزة والأنظمة، تقدم إي إس إس خدمات ما بعد البيع والضمان المعتمدة في المملكة والمنطقة. يستفيد عملاؤنا من تقليل فترات توقف المعدات، وسرعة الاستجابة، وضمان خدمة متطابقة مع معايير المصنع دون أعباء الشحن والتأخير الدولي.',
};

const DEFAULT_WHY_US = {
  industries_title: 'Industries Served',
  industries: ['Oil & Gas', 'Petrochemical', 'Power Generation', 'Water & Utilities'],
  why_title: 'Why Choose Us',
  why_description:
    'As the authorised local channel partner for the instrumentation and analyser brands we represent, ESS Saudi delivers factory certified after-sales and warranty services across the Kingdom. Clients benefit from reduced equipment downtime, faster response, and the confidence of OEM standard service without the delays and costs associated with routing support requests through overseas manufacturers.',
};

const AfterSalesWhyUsSection = () => {
  const { language, isRTL } = useLanguage();
  const defaultWhyUs = isRTL ? DEFAULT_WHY_US_AR : DEFAULT_WHY_US;
  const [data, setData] = useState(defaultWhyUs);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    setData(defaultWhyUs);

    fetchAfterSalesWhyUs()
      .then((res) => {
        if (!isMounted) return;

        const payload = res?.data?.data || res?.data || res || {};
        const hasIndustries = Array.isArray(payload.industries);

        setData({
          industries_title: payload.industries_title || defaultWhyUs.industries_title,
          industries: hasIndustries && payload.industries.length > 0 ? payload.industries : defaultWhyUs.industries,
          why_title: payload.why_title || defaultWhyUs.why_title,
          why_description: payload.why_description ?? defaultWhyUs.why_description,
        });
      })
      .catch((err) => console.error('Error fetching After-Sales Why Us section:', err));

    return () => {
      isMounted = false;
    };
  }, [language]);

  useEffect(() => {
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
  }, []);

  return (
    <section ref={sectionRef} className="w-full overflow-hidden font-sans">
      <style>{ANIMATION_CSS}</style>

      <div className="w-full bg-[#e8ecef] px-4 py-8 sm:px-6 sm:py-10 md:px-12 lg:px-20 lg:py-12">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-center gap-5 sm:gap-8 md:flex-row md:justify-between">
          <h2
            className={`shrink-0 text-center text-xl font-bold text-slate-800 sm:text-2xl md:text-left ${
              isVisible ? 'cap-industries-title' : 'opacity-0'
            }`}
          >
            {data.industries_title}
          </h2>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {data.industries.map((industry, index) => (
              <span
                key={industry}
                style={{ animationDelay: `${PILLS_START_MS + index * STAGGER_MS}ms` }}
                className={`rounded-full border border-slate-300 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 shadow-xs sm:px-5 sm:py-2 sm:text-sm ${
                  isVisible ? 'cap-pill' : 'opacity-0'
                }`}
              >
                {industry}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="w-full bg-white px-4 py-12 sm:px-6 sm:py-16 md:px-12 lg:px-20 lg:py-20">
        <div className="mx-auto max-w-4xl text-center">
          <h2
            className={`text-2xl font-black text-slate-900 sm:text-3xl md:text-4xl ${
              isVisible ? 'cap-why-title' : 'opacity-0'
            }`}
          >
            {data.why_title}
          </h2>

          <div
            className={`mx-auto my-4 h-1 w-16 bg-blue-600 sm:my-6 sm:w-20 ${
              isVisible ? 'cap-line' : 'opacity-0'
            }`}
          />

          <p
           className={`mx-auto max-w-3xl text-justify text-sm leading-relaxed text-slate-600 hyphens-none [text-align-last:left] [text-justify:inter-word] sm:text-base md:text-lg md:leading-loose ${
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

export default AfterSalesWhyUsSection;
