import React, { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { fetchAfterSalesServiceScope } from '../services/projectsServices';
import { useLanguage } from '../context/LanguageContext';

const DEFAULT_SCOPE_AR = {
  title: 'نطاق خدمات الصيانة والدعم',
  items: [
    'خدمات الضمان المعتمدة ومتابعة مطالبات المصنعين للأجهزة والأنظمة الموردة',
    'الصيانة الدورية الوقائية والصيانة العلاجية الطارئة',
    'خدمات المعايرة المعتمدة لأجهزة القياس ومحللات العمليات الصناعية',
    'استكشاف وتشخيص الأعطال وتقديم الدعم الميداني وعن بعد على مدار الساعة',
    'تحديد وتوفير وتوريد قطع الغيار الأصلية المعتمدة من المصنعين',
    'عقود صيانة سنوية شاملة (AMC) لتغطية تشغيلية طويلة الأجل',
  ],
  engineers_title: 'مهندسون وفنيون معتمدون ومدربون في مصانع OEM العالمية',
  engineers_content:
    "يجتاز مهندسو إي إس إس برامج تدريبية وتأهيلية مكثفة مباشرة في مرافق ومصانع شركائنا العالميين (OEM)، تغطي إجراءات التركيب والتشغيل والمعايرة والصيانة الدقيقة لكل خط إنتاج. يضمن هذا تقديم خدمات ميدانية متطورة في المملكة وفق أعلى المعايير القياسية مع سرعة استجابة وتواجد محلي دائم.",
};

const DEFAULT_SCOPE = {
  title: 'Service Scope',
  items: [
    'Warranty service and claim support for supplied instruments and systems',
    'Preventive maintenance and corrective maintenance',
    'Calibration services for process instrumentation and analysers',
    'Troubleshooting and fault diagnosis with on-site and remote support options',
    'Spare parts identification, sourcing, and supply',
    'Annual Maintenance Contracts (AMC) for long-term service coverage',
  ],
  engineers_title: 'Factory Trained & OEM Certified Engineers',
  engineers_content:
    "ESS Saudi's service engineers complete manufacturer led training and certification programmes at OEM facilities, covering installation, commissioning, calibration, and maintenance procedures specific to each product line. This ensures that service delivered in the Kingdom consistently meets manufacturer direct quality standards, with the added advantage of local accessibility and rapid response.",
};

const REVEAL_THRESHOLD = 0.15;
const CARD_STAGGER_MS = 120;

const HEADING_TEXT = 'text-3xl sm:text-4xl md:text-5xl';
const ENGINEERS_HEADING_TEXT = 'text-xl sm:text-2xl md:text-3xl';
const ITEM_TEXT = 'text-sm sm:text-base md:text-lg';

const Reveal = ({ delay = 0, className = '', children }) => {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: REVEAL_THRESHOLD }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  );
};

const AfterSalesServiceScopeSection = () => {
  const { language, isRTL } = useLanguage();
  const defaultScope = isRTL ? DEFAULT_SCOPE_AR : DEFAULT_SCOPE;
  const [data, setData] = useState(defaultScope);

  useEffect(() => {
    let isMounted = true;
    setData(defaultScope);

    fetchAfterSalesServiceScope()
      .then((res) => {
        if (!isMounted) return;

        const payload = res?.data?.data || res?.data || res || {};
        const hasItems = Array.isArray(payload.items);

        setData({
          title: payload.title || defaultScope.title,
          items: hasItems && payload.items.length > 0 ? payload.items : defaultScope.items,
          engineers_title: payload.engineers_title || defaultScope.engineers_title,
          engineers_content: payload.engineers_content ?? defaultScope.engineers_content,
        });
      })
      .catch((err) => console.error('Error fetching After-Sales Service Scope section:', err));

    return () => {
      isMounted = false;
    };
  }, [language]);

  const paragraphClass = `text-justify [text-justify:inter-word] break-words text-sm font-normal leading-relaxed text-slate-700 sm:text-base md:text-lg lg:text-xl ${
    isRTL ? '[text-align-last:right]' : '[text-align-last:left]'
  }`;

  return (
    <section className="w-full overflow-hidden bg-[#f8fafc] py-10 font-sans text-slate-800 sm:py-14 lg:py-20">
      <div className="mx-auto max-w-7xl space-y-10 px-4 sm:space-y-12 sm:px-6 lg:space-y-16 lg:px-12">
        <div className="space-y-6 sm:space-y-8 lg:space-y-10">
          <Reveal className="text-center">
            <h2 className={`break-words font-extrabold leading-tight text-[#0f172a] ${HEADING_TEXT}`}>
              {data.title}
            </h2>
            <div className="mx-auto mt-3 h-1 w-12 rounded-full bg-[#1b3270] sm:w-14" />
          </Reveal>

          <div className="grid grid-cols-1 gap-3 sm:gap-5 md:grid-cols-2">
            {data.items.map((item, index) => (
              <Reveal key={index} delay={(index % 2) * CARD_STAGGER_MS} className="h-full">
                <div className="group flex h-full items-start gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-blue-500 hover:shadow-lg sm:gap-4 sm:rounded-2xl sm:p-6">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1b3270] text-white transition-transform duration-300 group-hover:scale-110 sm:h-8 sm:w-8">
                    <Check className="h-3.5 w-3.5 stroke-[3] sm:h-4 sm:w-4" />
                  </div>
                  <p className={`min-w-0 break-words font-medium leading-relaxed text-slate-700 ${ITEM_TEXT}`}>
                    {item}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {data.engineers_content && (
          <Reveal>
            <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:space-y-6 sm:rounded-3xl sm:p-8 lg:p-10">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-3 sm:pb-4">
                <div className="h-6 w-1.5 shrink-0 rounded-full bg-[#1b3270] sm:h-7" />
                <h3 className={`min-w-0 break-words font-extrabold leading-snug text-[#0f172a] ${ENGINEERS_HEADING_TEXT}`}>
                  {data.engineers_title}
                </h3>
              </div>

              <p className={paragraphClass}>
                {data.engineers_content}
              </p>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
};

export default AfterSalesServiceScopeSection;
