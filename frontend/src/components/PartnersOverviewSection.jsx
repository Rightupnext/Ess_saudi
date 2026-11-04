import React, { useEffect, useState, useRef } from 'react';
import { fetchPartnersPage } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

const DEFAULT_OVERVIEW_AR = {
  paragraph_1:
    'تتبنى إي إس إس الشرق الأوسط نهجاً هندسياً تكاملياً لتلبية متطلبات المراقبة البيئية والتشغيلية المتقدمة لقطاعات النفط والغاز والبتروكيماويات والطاقة.',
  paragraph_2:
    'نقدم منتجات وخدمات مثبتة وموثوقة ميدانياً، مدعومة بكوادر هندسية وفنية مؤهلة لتقديم أعلى عائد استثماري وأفضل مستويات الموثوقية لعملائنا.',
  image_url:
    'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80',
};

const DEFAULT_OVERVIEW = {
  paragraph_1:
    "ESS Middle East embrace a total systems approach to meet the growing operational & environmental monitoring demands of the Oil & Gas, Petrochemical & Power sector industries.",
  paragraph_2:
    "We offer products & services which are technically proven in the field, well supported by qualified service personnel & most economical with excellent return of investment.",
  image_url:
    "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80",
};

const IMAGE_DELAY = 0;
const CARD_DELAY = 250;
const PARA_2_DELAY = 450;

const PartnersOverviewSection = () => {
  const { language, isRTL } = useLanguage();
  const defaultOverview = isRTL ? DEFAULT_OVERVIEW_AR : DEFAULT_OVERVIEW;
  const [overview, setOverview] = useState(defaultOverview);
  const [loading, setLoading] = useState(true);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    setOverview(defaultOverview);
    fetchPartnersPage()
      .then((res) => {
        const payload = res?.data?.data || res?.data || res || {};
        if (payload.overview) {
          setOverview({
            paragraph_1: payload.overview.paragraph_1 || defaultOverview.paragraph_1,
            paragraph_2: payload.overview.paragraph_2 || defaultOverview.paragraph_2,
            image_url: payload.overview.image_url || defaultOverview.image_url,
          });
        }
      })
      .catch((err) => console.error('Error fetching Partners Overview:', err))
      .finally(() => setLoading(false));
  }, [language]);

  useEffect(() => {
    if (loading || !sectionRef.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.15 }
    );

    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [loading]);

  if (loading) return null;

  return (
    <section ref={sectionRef} className="pt-16 sm:pt-24 pb-16 sm:pb-20 bg-white text-black relative overflow-hidden">
      <style>{`
        @keyframes partnersZoomIn {
          from { opacity: 0; transform: scale(1.08); }
          to   { opacity: 1; transform: scale(1); }
        }
        @keyframes partnersRiseUp {
          from { opacity: 0; transform: translateY(36px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes partnersFadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        .partners-hidden {
          opacity: 0;
          transition: opacity 0.4s ease;
        }
        .partners-zoom-in {
          animation: partnersZoomIn 1s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .partners-rise-up {
          animation: partnersRiseUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .partners-fade-in {
          animation: partnersFadeIn 0.8s ease-out both;
        }
        .mobile-text-justify {
          text-align: justify;
          text-justify: inter-word;
          hyphens: auto;
          -webkit-hyphens: auto;
        }
      `}</style>

      <div className="max-w-6xl mx-auto px-6 lg:px-10">
        <div
          className={`relative rounded-2xl overflow-hidden shadow-xl h-64 sm:h-80 lg:h-96 ${isVisible ? 'partners-zoom-in' : 'partners-hidden'}`}
          style={{ animationDelay: `${IMAGE_DELAY}ms` }}
        >
          <img
            src={overview.image_url || defaultOverview.image_url}
            alt="ESS Middle East"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        </div>

        <div className="mt-8 space-y-4">
          <div
            className={`p-6 rounded-2xl bg-slate-50 border border-slate-100 ${isVisible ? 'partners-rise-up' : 'partners-hidden'}`}
            style={{ animationDelay: `${CARD_DELAY}ms` }}
          >
            <p className={`text-slate-800 text-sm md:text-base leading-relaxed mobile-text-justify ${
              isRTL ? '[text-align-last:right]' : '[text-align-last:left]'
            }`}>
              {overview.paragraph_1}
            </p>
          </div>

          <div
            className={`p-6 rounded-2xl bg-white border border-slate-100 shadow-xs ${isVisible ? 'partners-fade-in' : 'partners-hidden'}`}
            style={{ animationDelay: `${PARA_2_DELAY}ms` }}
          >
            <p className={`text-slate-700 text-sm md:text-base leading-relaxed mobile-text-justify ${
              isRTL ? '[text-align-last:right]' : '[text-align-last:left]'
            }`}>
              {overview.paragraph_2}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PartnersOverviewSection;
