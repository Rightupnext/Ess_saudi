import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchMichellCTA } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

const DEFAULT_CTA_AR = {
  title: 'هل تبحث عن محلل القياس المناسب لتطبيقك الصناعي؟',
  subtitle:
    'أخبرنا بنوع الغاز ومستوى الضغط ونطاق القياس المطلوب. سيقوم فريقنا الهندسي باختيار وتخصيص أفضل نظام يلائم مصنعك بدقة.',
  button_text: 'تواصل معنا الآن',
  button_link: '/contact',
};

const DEFAULT_CTA = {
  title: 'Need the right analyzer for your application?',
  subtitle:
    'Tell us your gas, pressure, and measurement range. Our team will match an analyzer to your plant.',
  button_text: 'Contact Us',
  button_link: '/contact',
};

const MichellCTASection = () => {
  const { language, isRTL } = useLanguage();
  const defaultCta = isRTL ? DEFAULT_CTA_AR : DEFAULT_CTA;
  const [data, setData] = useState(defaultCta);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setData(defaultCta);

    fetchMichellCTA()
      .then((res) => {
        if (!isMounted) return;
        const content = res?.data?.data || res?.data || res;
        if (content) {
          setData((prev) => ({
            title: content.title || defaultCta.title,
            subtitle: content.subtitle || defaultCta.subtitle,
            button_text: content.button_text || defaultCta.button_text,
            button_link: content.button_link || defaultCta.button_link,
          }));
        }
      })
      .catch((err) => {
        console.error('Failed to load Michell CTA section:', err);
      });

    return () => {
      isMounted = false;
    };
  }, [language]);

  return (
    <section className="w-full bg-[#e3edf8] px-4 py-10 text-center font-sans sm:px-6 sm:py-14 md:px-12 lg:px-20 lg:py-16">
      <div className="mx-auto max-w-4xl space-y-3 sm:space-y-4">
        <h2 className="break-words text-xl font-extrabold leading-snug tracking-tight text-[#0e1d30] sm:text-2xl md:text-3xl lg:text-4xl">
          {data.title}
        </h2>

        <p className="mx-auto max-w-2xl text-xs leading-relaxed text-[#5c6d82] sm:text-sm">
          {data.subtitle}
        </p>

        <div className="pt-3 sm:pt-4">
          <Link
            to={data.button_link}
            className="inline-block rounded-full bg-[#1b3270] px-6 py-2.5 text-xs font-bold text-white shadow-md transition-all hover:bg-blue-600 sm:px-8 sm:py-3 sm:text-sm"
          >
            {data.button_text}
          </Link>
        </div>
      </div>
    </section>
  );
};

export default MichellCTASection;
