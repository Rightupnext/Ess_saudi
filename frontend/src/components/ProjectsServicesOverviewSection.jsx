import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchProjectsServicesOverview } from '../services/projectsServices';
import { useLanguage } from '../context/LanguageContext';

const DEFAULT_OVERVIEW_AR = {
  paragraph_1:
    "تتبنى إي إس إس نهجاً هندسياً تكاملياً وشاملاً لتلبية المتطلبات المتزايدة في الرقابة البيئية والعملياتية لقطاعات النفط والغاز والبتروكيماويات والطاقة.",
  paragraph_2:
    "نقدم حلولاً وخدمات هندسية متطورة ومجربة ميدانياً، مدعومة بكوادر فنية مؤهلة لتقديم أعلى مستويات الكفاءة والموثوقية وتحقيق أفضل عائد استثماري.",
  image_url: "",
  cta_button_text: "اتصل بنا",
  cta_button_url: "/contact",
};

const DEFAULT_OVERVIEW = {
  paragraph_1:
    "ESS Saudi embrace a total systems approach to meet the growing operational & environmental monitoring demands of the Oil & Gas, Petrochemical & Power sector industries.",
  paragraph_2:
    "We offer products & services which are technically proven in the field, well supported by qualified service personnel & most economical with excellent return of investment.",
  image_url: "",
  cta_button_text: "Contact Us",
  cta_button_url: "/contact",
};

const IMAGE_HEIGHT_CLASS = 'h-[220px] sm:h-[320px] md:h-[400px] lg:h-full lg:min-h-[440px]';

const ProjectsServicesOverviewSection = () => {
  const { language, isRTL } = useLanguage();
  const defaultOverview = isRTL ? DEFAULT_OVERVIEW_AR : DEFAULT_OVERVIEW;
  const [data, setData] = useState(defaultOverview);
  const [imageLoaded, setImageLoaded] = useState(false);

  const currentImage = data.image_url || '';

  useEffect(() => {
    if (!currentImage) {
      setImageLoaded(false);
      return;
    }
    const img = new Image();
    img.src = currentImage;
    if (img.complete) {
      setImageLoaded(true);
    } else {
      setImageLoaded(false);
      img.onload = () => setImageLoaded(true);
      img.onerror = () => setImageLoaded(true);
    }
  }, [currentImage]);

  useEffect(() => {
    let isMounted = true;
    setData(defaultOverview);

    fetchProjectsServicesOverview()
      .then((res) => {
        if (!isMounted) return;

        const payload = res?.data?.data || res?.data || res || {};
        const rawImg = typeof (payload.image_url || payload.bg_image_url || payload.image) === 'string'
          ? (payload.image_url || payload.bg_image_url || payload.image).trim().replace(/^["']|["']$/g, '')
          : '';

        const buttonText =
          payload.cta_button_text ||
          payload.button_text ||
          defaultOverview.cta_button_text;

        const buttonUrl =
          payload.cta_button_url ||
          payload.button_link ||
          payload.button_url ||
          defaultOverview.cta_button_url;

        const freshData = {
          paragraph_1: payload.paragraph_1 ?? defaultOverview.paragraph_1,
          paragraph_2: payload.paragraph_2 ?? defaultOverview.paragraph_2,
          image_url: rawImg || defaultOverview.image_url,
          cta_button_text: buttonText,
          cta_button_url: buttonUrl,
        };

        setData(freshData);
      })
      .catch((err) => {
        console.error('Error fetching Projects & Services Overview:', err);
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
            <div className={`relative w-full overflow-hidden rounded-2xl shadow-xl bg-slate-100 ${IMAGE_HEIGHT_CLASS}`}>
              {currentImage ? (
                <img
                  src={currentImage}
                  alt="Projects & Services Overview"
                  className={`h-full w-full object-cover object-center transition-opacity duration-300 ${
                    imageLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              ) : (
                <div className="h-full w-full bg-slate-200" />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProjectsServicesOverviewSection;
