import React, { useEffect, useState } from 'react';
import { fetchAboutStory } from '../services/aboutService';
import { useLanguage } from '../context/LanguageContext';

const DEFAULT_STORY_AR = {
  tagline: '',
  title: 'قصتنا: عقدان من الشراكة الموثوقة والريادة الصناعية',
  paragraph_1:
    'لأكثر من عقدين من الزمان، كانت شركة الأنظمة والخدمات الأساسية (ESS) حجر الزاوية في المشهد الصناعي في المنطقة. تحت إدارة فريق من الكوادر الفنية المؤهلة وذوي الخبرة العميقة، نقدم حلولاً متطورة لقطاعات النفط والغاز، والملاحة البحرية، والمجالات الصناعية عبر الشرق الأوسط. لقد منحنا تواجدنا المحلي فهماً دقيقاً للتحديات التشغيلية الفريدة والفرص الاستثمارية في دول مجلس التعاون الخليجي، مما مكننا من تلبيتها بكفاءة عالية واحترافية لا تضاهى.',
  paragraph_2:
    'تتعزز قدراتنا بشكل وثيق من خلال شراكاتنا الاستراتيجية مع كبرى الشركات العالمية الرائدة. توفر لنا هذه الشراكات استقراراً واسعاً وموارد تقنية هائلة والتزاماً مشتركاً بالتميز والابتكار المستمر في مجالات الغازات الصناعية، والمشاريع الكهروميكانيكية، وتصنيع الهياكل الفولاذية، وخدمات حقول النفط.',
  paragraph_3:
    'لقد أكسبنا هذا التكامل القوي ثقة كبرى المنشآت الحيوية في المنطقة. تشمل قاعدة عملائنا المتميزة كبرى شركات النفط والغاز البرية والبحرية، ومصانع البتروكيماويات المتقدمة، ومحطات توليد الطاقة الكهربائية، ومرافق معالجة المياه ومياه الصرف الصحي.'
};

const DEFAULT_STORY = {
  tagline: '',
  title: 'Our Story: Two Decades of Trusted Partnership',
  paragraph_1:
    "For over two decades, Essential Systems & Services (ESS Saudi) has been a cornerstone of the region's industrial landscape. Managed by a team of technically qualified professionals, we bring deep-seated expertise to the Oil & Gas, Marine, and Industrial sectors across the Middle East. Our local presence in the region has given us an in-depth understanding of the unique operational challenges and opportunities within the GCC enabling us to address them efficiently using our experience and resources.",
  paragraph_2:
    "Our strength is further amplified by our strategic association with regional industry leaders. This partnership provides us with significant stability, resources, and a shared commitment to excellence, drawing from vast experience in industrial gases, electro-mechanical projects, steel fabrication, and oil field services.",
  paragraph_3:
    "This robust combination has earned us the trust of the region's most critical industries. Our distinguished client base includes major Onshore and Offshore Oil & Gas companies, leading Petrochemical producers, Power Generation plants, and Water and Waste Water Treatment operators.",
};

// Justified text, no hyphenation, words are never split.
// Last line follows normal alignment (left in LTR, right in RTL).
const PARAGRAPH_CLASS =
  'text-justify [text-justify:inter-word] [hyphens:none] break-normal';

const OurStorySection = () => {
  const { language, isRTL } = useLanguage();
  const defaultStory = isRTL ? DEFAULT_STORY_AR : DEFAULT_STORY;
  const [story, setStory] = useState(defaultStory);

  useEffect(() => {
    let isMounted = true;
    setStory(defaultStory);

    fetchAboutStory()
      .then((res) => {
        if (!isMounted) return;

        const payload = res?.data || res || {};

        const freshStory = {
          tagline: payload.tagline || defaultStory.tagline,
          title: payload.title || defaultStory.title,
          paragraph_1: payload.paragraph_1 || defaultStory.paragraph_1,
          paragraph_2: payload.paragraph_2 || defaultStory.paragraph_2,
          paragraph_3: payload.paragraph_3 || defaultStory.paragraph_3,
        };

        setStory(freshStory);
      })
      .catch((err) => console.error('Error loading Our Story content:', err));

    return () => {
      isMounted = false;
    };
  }, [language]);

  const paragraphClass = PARAGRAPH_CLASS;

  return (
    <section className="relative overflow-hidden bg-white px-3 py-10 text-slate-900 sm:px-6 sm:py-16 lg:py-20">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] opacity-40 [background-size:24px_24px]" />

      <div className="relative z-10 mx-auto max-w-5xl space-y-6 rounded-2xl border border-slate-200/80 bg-slate-50/70 px-4 py-8 text-center shadow-lg backdrop-blur-md sm:space-y-8 sm:rounded-3xl sm:px-10 sm:py-12 sm:shadow-xl lg:space-y-10 lg:px-12 lg:py-14">
        {story.tagline && (
          <div className="flex items-center justify-center gap-2 sm:gap-4">
            <span className="h-[2px] w-8 bg-emerald-500 sm:w-16" />
            <span className="text-[11px] font-black uppercase tracking-widest text-emerald-600 sm:text-sm">
              {story.tagline}
            </span>
            <span className="h-[2px] w-8 bg-emerald-500 sm:w-16" />
          </div>
        )}

        {story.title && (
          <h2 className="mx-auto max-w-4xl break-words text-xl font-black uppercase leading-snug tracking-tight text-[#1E3A8A] sm:text-3xl lg:text-4xl">
            {story.title}
          </h2>
        )}

        <div className="mx-auto max-w-4xl space-y-5 text-sm font-normal leading-relaxed text-slate-700 sm:space-y-6 sm:text-base md:text-lg md:leading-loose lg:space-y-8">
          {story.paragraph_1 && <p className={paragraphClass}>{story.paragraph_1}</p>}
          {story.paragraph_2 && <p className={paragraphClass}>{story.paragraph_2}</p>}
          {story.paragraph_3 && <p className={paragraphClass}>{story.paragraph_3}</p>}
        </div>
      </div>
    </section>
  );
};

export default OurStorySection;