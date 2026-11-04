import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Layers, Target, Disc, Droplets, Bell, ArrowRight, ArrowLeft } from 'lucide-react';
import { fetchProjectsServicesGrid } from '../services/projectsServices';
import { useLanguage } from '../context/LanguageContext';

const CARD_STAGGER_MS = 100;
const REVEAL_THRESHOLD = 0.15;
const ICON_CLASS = 'w-8 h-8 text-slate-500 group-hover:text-white transition-colors duration-300 stroke-[2]';

const DEFAULT_CARDS_AR = [
  { id: 'ps-1', title: 'أجهزة قياس الرطوبة ونقطة الندى', icon_type: 'droplet', logo_url: '', link_url: '/projects-services/moisture-dew-point' },
  { id: 'ps-2', title: 'كواشف اللهب والغاز الصناعية', icon_type: 'flame', logo_url: '', link_url: '/projects-services/flame-gas-detectors' },
  { id: 'ps-3', title: 'أجهزة فيسدا للإنذار المبكر بالدخان والحريق', icon_type: 'target', logo_url: '', link_url: '/projects-services/vesda-smoke-detection' },
  { id: 'ps-4', title: 'محللات العمليات الصناعية', icon_type: 'layers', logo_url: '', link_url: '/projects-services/process-analyzers' },
  { id: 'ps-5', title: 'أجهزة القياس والتحكم في العمليات', icon_type: 'disc', logo_url: '', link_url: '/projects-services/process-instrumentation' },
  { id: 'ps-6', title: 'أجهزة قياس نسبة المياه في النفط الخام', icon_type: 'droplet', logo_url: '', link_url: '/projects-services/water-cut-meters' },
  { id: 'ps-7', title: 'أجهزة الإنذار الضوئية والصوتية', icon_type: 'bell', logo_url: '', link_url: '/projects-services/beacons-sounders' },
];

const DEFAULT_CARDS = [
  { id: 'ps-1', title: 'Moisture & Dew Point Measurement Instruments', icon_type: 'droplet', logo_url: '', link_url: '/projects-services/moisture-dew-point' },
  { id: 'ps-2', title: 'Flame & Gas Detectors', icon_type: 'flame', logo_url: '', link_url: '/projects-services/flame-gas-detectors' },
  { id: 'ps-3', title: 'VESDA® Aspirating Smoke Detection & Fire Alarm Devices', icon_type: 'target', logo_url: '', link_url: '/projects-services/vesda-smoke-detection' },
  { id: 'ps-4', title: 'Process Analyzers', icon_type: 'layers', logo_url: '', link_url: '/projects-services/process-analyzers' },
  { id: 'ps-5', title: 'Process Instrumentation', icon_type: 'disc', logo_url: '', link_url: '/projects-services/process-instrumentation' },
  { id: 'ps-6', title: 'Upstream Instrumentation (Water Cut Meters)', icon_type: 'droplet', logo_url: '', link_url: '/projects-services/water-cut-meters' },
  { id: 'ps-7', title: 'Beacons & Sounders', icon_type: 'bell', logo_url: '', link_url: '/projects-services/beacons-sounders' },
];

const ProjectsServicesGrid = () => {
  const { language, isRTL } = useLanguage();
  const defaultCards = isRTL ? DEFAULT_CARDS_AR : DEFAULT_CARDS;
  const [cards, setCards] = useState(defaultCards);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    setCards(defaultCards);

    fetchProjectsServicesGrid()
      .then((res) => {
        if (!isMounted) return;

        const payload = res?.data?.data || res?.data || res || {};
        const freshCards = Array.isArray(payload.cards) && payload.cards.length > 0
          ? payload.cards
          : defaultCards;

        setCards(freshCards);
      })
      .catch((err) => console.error('Error loading Projects & Services grid:', err));

    return () => {
      isMounted = false;
    };
  }, [language]);

  useEffect(() => {
    if (!sectionRef.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: REVEAL_THRESHOLD }
    );

    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const getCardIcon = (type) => {
    switch (type) {
      case 'flame': return <Flame className={ICON_CLASS} />;
      case 'layers': return <Layers className={ICON_CLASS} />;
      case 'target': return <Target className={ICON_CLASS} />;
      case 'disc': return <Disc className={ICON_CLASS} />;
      case 'droplet': return <Droplets className={ICON_CLASS} />;
      case 'bell': return <Bell className={ICON_CLASS} />;
      default: return <Layers className={ICON_CLASS} />;
    }
  };

  return (
    <section ref={sectionRef} className="bg-slate-50 py-16 px-4 sm:px-6 lg:px-12 border-t border-slate-200">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 items-stretch gap-6">
          {cards.map((card, index) => (
            <div
              key={card.id || card.title}
              style={{ animationDelay: `${index * CARD_STAGGER_MS}ms` }}
              className={`${
                isVisible ? 'opacity-100' : 'opacity-0'
              } relative overflow-hidden w-full bg-white border border-slate-200 rounded-2xl p-6 flex flex-col items-center text-center shadow-xs hover:shadow-xl hover:border-blue-200 hover:-translate-y-2 transition-all duration-300 group`}
            >
              <span className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-[#1E3A8A] to-[#155CFB] scale-x-0 origin-left group-hover:scale-x-100 transition-transform duration-500" />

              <div className="h-20 w-full flex items-center justify-center mb-4">
                {card.logo_url ? (
                  <img src={card.logo_url} alt={card.title} className="max-h-16 max-w-[80%] object-contain" />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-slate-100 group-hover:bg-blue-900 flex items-center justify-center transition-all duration-300 group-hover:scale-110">
                    {getCardIcon(card.icon_type)}
                  </div>
                )}
              </div>

              <div className="flex-grow flex items-center justify-center mb-6">
                <h3 className="text-slate-900 group-hover:text-blue-900 text-base md:text-lg font-bold leading-snug transition-colors duration-300">
                  {card.title}
                </h3>
              </div>

              <div className="w-full mt-auto flex justify-center">
                <Link
                  to={card.link_url || '#'}
                  className="inline-flex items-center justify-center gap-2 w-full max-w-[160px] bg-[#1E3A8A] hover:bg-[#155CFB] text-white text-xs font-black tracking-wider uppercase py-2.5 px-4 rounded-full shadow-xs transition-all active:scale-95 text-center"
                >
                  <span>{isRTL ? 'المزيد' : 'KNOW MORE'}</span>
                  {isRTL ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProjectsServicesGrid;
