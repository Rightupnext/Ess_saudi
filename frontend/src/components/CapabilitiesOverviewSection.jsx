import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { fetchCapabilitiesOverview } from '../services/projectsServices';
import { useLanguage } from '../context/LanguageContext';

const AUTOPLAY_MS = 4000;

const ANIMATION_CSS = `
  @keyframes ess-fade-up {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes ess-slide-in {
    from { opacity: 0; transform: scale(0.96) translateX(16px); }
    to   { opacity: 1; transform: scale(1) translateX(0); }
  }
  @keyframes ess-line-grow {
    from { transform: scaleY(0); }
    to   { transform: scaleY(1); }
  }

  .ess-media     { animation: ess-fade-up 0.7s ease-out both; }
  .ess-line      { animation: ess-line-grow 0.8s ease-out 0.2s both; transform-origin: top; }
  .ess-para-1    { animation: ess-fade-up 0.7s ease-out 0.35s both; }
  .ess-para-2    { animation: ess-fade-up 0.7s ease-out 0.55s both; }
  .ess-slide     { animation: ess-slide-in 0.5s ease-out both; }

  @media (prefers-reduced-motion: reduce) {
    .ess-media, .ess-line, .ess-para-1, .ess-para-2, .ess-slide {
      animation: none !important;
    }
  }
`;

const DEFAULT_OVERVIEW_AR = {
  paragraph_1:
    "بالإضافة إلى توريد أجهزة القياس والتحليل وأنظمة أخذ العينات من كبرى الشركات العالمية المعتمدة، تقدم إي إس إس حلولاً هندسية متكاملة وتنفيذاً شاملاً للمشاريع بدءاً من التصميم الأولي وحتى التركيب والاختبار والتشغيل الميداني. نعمل جنباً إلى جنب مع مقاولي الهندسة والتوريد والإنشاء والمستخدمين النهائيين لتسليم مشاريع متكاملة تلبي أعلى معايير السلامة والجودة العالمية في المملكة والمنطقة.",
  paragraph_2:
    "تشمل قدراتنا الهندسية الداخلية التصميم الأساسي والتفصيلي، وتكامل لوحات التحكم والأنظمة، واختبارات قبول المصنع والموقع (FAT/SAT)، ودعم التركيب والتشغيل. يتيح هذا لشركة إي إس إس تحمل المسؤولية الكاملة عن نطاق المشروع الشامل من المواصفات والتصميم وحتى التسليم النهائي، بدلاً من حصر دورنا في توريد المعدات فقط.",
  images: [],
};

const DEFAULT_OVERVIEW = {
  paragraph_1:
    "In addition to supplying process instruments, analysers, and sampling systems from internationally recognised manufacturers, ESS Saudi provides in-house engineering and project execution from initial design through installation, testing, and commissioning. We work directly with EPC contractors and end users to deliver instrumentation, process analyser, control system, and safety system projects that meet project-specific technical requirements and applicable engineering and safety standards across Saudi Arabia.",
  paragraph_2:
    "Our in-house capabilities include basic and detailed engineering, panel and system integration, Factory Acceptance Testing and Site Acceptance Testing (FAT/SAT), and installation and commissioning support. This enables ESS Saudi to take full responsibility for the complete project scope from specification and design through to handover, rather than limiting our role to equipment supply alone.",
  images: [],
};

const CapabilitiesOverviewSection = () => {
  const { language, isRTL } = useLanguage();
  const defaultOverview = isRTL ? DEFAULT_OVERVIEW_AR : DEFAULT_OVERVIEW;
  const [data, setData] = useState(defaultOverview);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  useEffect(() => {
    if (!data.images || data.images.length === 0) return;
    data.images.forEach((url) => {
      if (url) {
        const img = new Image();
        img.src = url;
      }
    });
  }, [data.images]);

  const currentImage = data.images && data.images.length > 0 ? data.images[activeImageIdx] : null;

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

    fetchCapabilitiesOverview()
      .then((res) => {
        if (!isMounted) return;

        const payload = res?.data?.data || res?.data || res || {};

        let galleryImages = Array.isArray(payload.images) && payload.images.length > 0
          ? payload.images
          : [];

        if (galleryImages.length === 0 && (payload.image_url || payload.bg_image_url)) {
          galleryImages = [payload.image_url || payload.bg_image_url];
        }

        const freshData = {
          paragraph_1: payload.paragraph_1 ?? defaultOverview.paragraph_1,
          paragraph_2: payload.paragraph_2 ?? defaultOverview.paragraph_2,
          images: galleryImages,
        };

        setData(freshData);
      })
      .catch((err) => {
        console.error('Error fetching Capabilities Overview:', err);
      });

    return () => {
      isMounted = false;
    };
  }, [language]);

  useEffect(() => {
    if (!data.images || data.images.length <= 1 || isPaused) return;

    const timer = setInterval(() => {
      setActiveImageIdx((prev) => (prev + 1) % data.images.length);
    }, AUTOPLAY_MS);

    return () => clearInterval(timer);
  }, [data.images, isPaused]);

  const handlePrev = () => {
    setActiveImageIdx((prev) => (prev === 0 ? data.images.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveImageIdx((prev) => (prev + 1) % data.images.length);
  };

  const paragraphClass = `text-justify [text-justify:inter-word] break-words text-sm font-normal leading-relaxed text-slate-700 sm:text-base md:text-lg lg:text-xl ${
    isRTL ? '[text-align-last:right]' : '[text-align-last:left]'
  }`;

  return (
    <section className="relative w-full overflow-hidden bg-white py-10 font-sans text-slate-800 sm:py-14 lg:py-24">
      <style>{ANIMATION_CSS}</style>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
        <div className="grid grid-cols-1 items-stretch gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="flex flex-col justify-center lg:col-span-7">
            <div className="space-y-6 sm:space-y-8">
              <p className={paragraphClass}>{data.paragraph_1}</p>
              <p className={paragraphClass}>{data.paragraph_2}</p>
            </div>
          </div>

          <div className="flex items-stretch justify-center lg:col-span-5">
            <div
              className="relative w-full overflow-hidden rounded-2xl shadow-xl bg-slate-100 min-h-[300px] h-[340px] sm:h-[400px] lg:h-auto"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              {currentImage ? (
                <img
                  key={currentImage}
                  src={currentImage}
                  alt="Capabilities Overview"
                  className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-300 ${
                    imageLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              ) : (
                <div className="absolute inset-0 h-full w-full bg-slate-200" />
              )}

              {data.images && data.images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white hover:bg-black/70 transition"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white hover:bg-black/70 transition"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CapabilitiesOverviewSection;