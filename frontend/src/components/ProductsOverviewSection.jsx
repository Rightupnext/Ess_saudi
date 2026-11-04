import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchProductsPage } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

const DEFAULT_CONTENT_AR = {
  paragraph_1:
    'تتبنى إي إس إس الشرق الأوسط نهجاً هندسياً شاملاً ومتكاملاً لتلبية المتطلبات التشغيلية ومراقبة البيئة المتزايدة في قطاعات النفط والغاز والبتروكيماويات وتوليد الطاقة الكهربائية.',
  paragraph_2:
    'نقدم منتجات وحلولاً تقنية متطورة ومجربة ميدانياً بكفاءة، مدعومة بكوادر فنية مؤهلة ومدربة لضمان أعلى مستويات الأداء التشغيلي وأفضل عائد على الاستثمار لعملائنا.',
  button_text: 'تواصل معنا',
  button_link: '/contact',
  image_url: '',
};

const DEFAULT_CONTENT = {
  paragraph_1:
    'ESS Middle East embrace a total systems approach to meet the growing operational & environmental monitoring demands of the Oil & Gas, Petrochemical & Power sector industries.',
  paragraph_2:
    'We offer products & services which are technically proven in the field, well supported by qualified service personnel & most economical with excellent return of investment.',
  button_text: 'Contact Us',
  button_link: '/contact',
  image_url: '',
};

const ProductsOverviewSection = () => {
  const { language, isRTL } = useLanguage();
  const defaultContent = isRTL ? DEFAULT_CONTENT_AR : DEFAULT_CONTENT;
  const [content, setContent] = useState(defaultContent);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setContent(defaultContent);

    fetchProductsPage()
      .then((res) => {
        if (!isMounted) return;

        const payload = res?.data?.data || res?.data || res || {};
        const overview = payload.content || {};

        setContent({
          paragraph_1: overview.paragraph_1 || defaultContent.paragraph_1,
          paragraph_2: overview.paragraph_2 || defaultContent.paragraph_2,
          button_text: overview.button_text || defaultContent.button_text,
          button_link: overview.button_link || defaultContent.button_link,
          image_url: overview.image_url || '',
        });
      })
      .catch((err) => {
        console.error('Failed to fetch Products overview content:', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [language]);

  const paragraphClass = `text-black text-sm md:text-base leading-relaxed font-normal md:text-justify md:[text-justify:inter-word] break-words ${
    isRTL ? 'text-right md:[text-align-last:right]' : 'text-left md:[text-align-last:left]'
  }`;

  if (loading) {
    return (
      <section className="bg-white py-20 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </section>
    );
  }

  return (
    <section className="bg-white py-12 md:py-20 px-4 sm:px-6 lg:px-8 border-b border-slate-100">
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-8 lg:gap-12 items-center">
        <div className="w-full md:w-3/5 space-y-6">
          <p className={paragraphClass}>{content.paragraph_1}</p>
          <p className={paragraphClass}>{content.paragraph_2}</p>
          {content.button_text && (
            <div className="pt-2">
              <Link
                to={content.button_link}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition shadow-sm"
              >
                <span>{content.button_text}</span>
                <span className={isRTL ? 'rotate-180 inline-block' : 'inline-block'}>→</span>
              </Link>
            </div>
          )}
        </div>
        {content.image_url && (
          <div className="w-full md:w-2/5">
            <img
              src={content.image_url}
              alt="Overview"
              className="rounded-2xl shadow-lg w-full object-cover max-h-80"
            />
          </div>
        )}
      </div>
    </section>
  );
};

export default ProductsOverviewSection;
