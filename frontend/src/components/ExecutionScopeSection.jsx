import React, { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { fetchExecutionScope } from '../services/projectsServices';
import { useLanguage } from '../context/LanguageContext';

const DEFAULT_SCOPE_AR = {
  title: 'نطاق التنفيذ الهندسي',
  items: [
    'الهندسة الأساسية والتفصيلية لأنظمة الأجهزة الدقيقة والتحكم وأنظمة السلامة الصناعية',
    'تصميم وتكامل غرف المحللات، ولوحات التحكم، ولوحات الحريق والغاز (F&G)',
    'هندسة وتكامل أنظمة أخذ العينات لتطبيقات الغاز والسوائل',
    'تصميم أنظمة السلامة المتوافقة مع معايير SIL وفقاً لدورة حياة السلامة (IEC 61511)',
    'إجراء اختبارات القبول في المصنع (FAT) واختبارات القبول في الموقع (SAT)',
    'التركيب، والاختبار الميداني، والتشغيل الكامل',
    'التوثيق الفني الشامل للمشروع، والمخططات التنفيذية، وحزم التسليم النهائي',
  ],
  standards_title: 'المعايير والمطابقة الدولية',
  standards_content:
    "تلتزم إي إس إس بتطبيق متطلبات هندسة المستخدم النهائي والمعايير الدولية المعترف بها بما في ذلك IEC 61511 وIEC 61508 والمعايير الهندسية المعمول بها في أرامكو السعودية (SAES) طوال مراحل تنفيذ المشروع لضمان التوافق التام مع بيئات العمل القاسية وأعلى مستويات السلامة الوظيفية.",
};

const DEFAULT_SCOPE = {
  title: 'Execution Scope',
  items: [
    'Basic and detailed engineering for instrumentation, control, and safety systems',
    'Analyser shelter, control panel, and Fire & Gas (F&G) panel design and integration',
    'Sampling system engineering for Gas and Liquid applications',
    'SIL rated safety system design per applicable safety lifecycle requirements (IEC 61511)',
    'Factory Acceptance Testing (FAT) and Site Acceptance Testing (SAT)',
    'Installation, testing, and commissioning',
    'Project documentation, as-built drawings, and handover packages',
  ],
  standards_title: 'Standards & Compliance',
  standards_content:
    "ESS Saudi applies relevant end-user engineering requirements and recognised international safety standards including IEC 61511, IEC 61508, and applicable Saudi Aramco Engineering Standards (SAES) throughout project execution. This approach ensures that engineered systems are fully compatible with existing plant infrastructure and aligned with the site's safety and functional safety requirements.",
};

const REVEAL_THRESHOLD = 0.15;
const CARD_STAGGER_MS = 120;

const HEADING_TEXT = 'text-3xl sm:text-4xl md:text-5xl';
const STANDARDS_HEADING_TEXT = 'text-xl sm:text-2xl md:text-3xl';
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

const ExecutionScopeSection = () => {
  const { language, isRTL } = useLanguage();
  const defaultScope = isRTL ? DEFAULT_SCOPE_AR : DEFAULT_SCOPE;
  const [data, setData] = useState(defaultScope);

  useEffect(() => {
    let isMounted = true;
    setData(defaultScope);

    fetchExecutionScope()
      .then((res) => {
        if (!isMounted) return;

        const payload = res?.data?.data || res?.data || res || {};
        const hasItems = Array.isArray(payload.items);

        setData({
          title: payload.title || defaultScope.title,
          items: hasItems && payload.items.length > 0 ? payload.items : defaultScope.items,
          standards_title: payload.standards_title || defaultScope.standards_title,
          standards_content: payload.standards_content ?? defaultScope.standards_content,
        });
      })
      .catch((err) => console.error('Error fetching Execution Scope section:', err));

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

        {data.standards_content && (
          <Reveal>
            <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:space-y-6 sm:rounded-3xl sm:p-8 lg:p-10">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-3 sm:pb-4">
                <div className="h-6 w-1.5 shrink-0 rounded-full bg-[#1b3270] sm:h-7" />
                <h3 className={`min-w-0 break-words font-extrabold leading-snug text-[#0f172a] ${STANDARDS_HEADING_TEXT}`}>
                  {data.standards_title}
                </h3>
              </div>

              <p className={paragraphClass}>
                {data.standards_content}
              </p>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
};

export default ExecutionScopeSection;
