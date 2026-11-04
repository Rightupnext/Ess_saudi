import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchSystemsOverview } from '../services/SystemsSolutions';
import { useLanguage } from '../context/LanguageContext';

const DEFAULT_OVERVIEW_AR = {
  paragraph_1:
    "تتبنى إي إس إس نهجاً شاملاً ومتكاملاً في الأنظمة الهندسية لتلبية المتطلبات المتزايدة في الرقابة البيئية والعملياتية لقطاعات النفط والغاز والبتروكيماويات والطاقة.",
  paragraph_2:
    "نقدم منتجات وخدمات مثبتة ومختبرة ميدانياً، مدعومة بكوادر فنية مؤهلة لتقديم أعلى مستويات الكفاءة وأفضل عائد اقتصادي على الاستثمار.",
  image_url:
    "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80",
  cta_button_text: "اتصل بنا",
  cta_button_url: "/contact",
};

const DEFAULT_OVERVIEW = {
  paragraph_1:
    "ESS Saudi embrace a total systems approach to meet the growing operational & environmental monitoring demands of the Oil & Gas, Petrochemical & Power sector industries.",
  paragraph_2:
    "We offer products & services which are technically proven in the field, well supported by qualified service personnel & most economical with excellent return of investment.",
  image_url:
    "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80",
  cta_button_text: "Contact Us",
  cta_button_url: "/contact",
};

const IMAGE_HEIGHT_CLASS = 'h-[220px] sm:h-[320px] md:h-[400px] lg:h-full lg:min-h-[440px]';

const SystemsOverviewSection = () => {
  const { language, isRTL } = useLanguage();
  const defaultOverview = isRTL ? DEFAULT_OVERVIEW_AR : DEFAULT_OVERVIEW;
  const [data, setData] = useState(defaultOverview);

  useEffect(() => {
    let isMounted = true;
    setData(defaultOverview);

    fetchSystemsOverview()
      .then((res) => {
        if (!isMounted) return;

        const payload = res?.data || res || {};
        const freshData = {
          paragraph_1: payload.paragraph_1 ?? defaultOverview.paragraph_1,
          paragraph_2: payload.paragraph_2 ?? defaultOverview.paragraph_2,
          image_url: payload.image_url || defaultOverview.image_url,
          cta_button_text: payload.cta_button_text || defaultOverview.cta_button_text,
          cta_button_url: payload.cta_button_url || defaultOverview.cta_button_url,
        };

        setData(freshData);
      })
      .catch((err) => {
        console.error('Error fetching Systems Overview:', err);
      });

    return () => {
      isMounted = false;
    };
  }, [language]);

  const paragraphClass = `text-justify [text-justify:inter-word] break-words text-sm font-normal leading-relaxed text-slate-700 sm:text-base md:text-lg lg:text-xl ${
    isRTL ? '[text-align-last:right]' : '[text-align-last:left]'
  }`;

  return (
    <section className="relative w-full overflow-hidden bg-white py-10 font-sans text-slate-800 sm:py-14 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
        <div className="grid grid-cols-1 items-stretch gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="flex flex-col justify-center lg:col-span-7">
            <div className="space-y-6 sm:space-y-8">
              <p className={paragraphClass}>{data.paragraph_1}</p>
              <p className={paragraphClass}>{data.paragraph_2}</p>
              <div className="pt-2">
                <Link
                  to={data.cta_button_url}
                  className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-8 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-blue-700"
                >
                  <span>{data.cta_button_text}</span>
                  <span className={isRTL ? 'rotate-180 mr-2 inline-block' : 'ml-2 inline-block'}>→</span>
                </Link>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center lg:col-span-5">
            <div className={`relative w-full overflow-hidden rounded-2xl shadow-xl ${IMAGE_HEIGHT_CLASS}`}>
              <img
                src={data.image_url}
                alt="Systems Overview"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SystemsOverviewSection;
