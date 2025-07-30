import React, { useState, useRef, useEffect } from "react";
import { useTranslation } from 'react-i18next';
import "../styles/styles.css";
import "../styles/mediaqueries.css";

function Faq() {
  const { t } = useTranslation('faq');
  const [activeIndex, setActiveIndex] = useState(null);
  const contentRefs = useRef([]);
  const faqWrapperRef = useRef(null);

  // Translated FAQs
  const faqs = Array.from({ length: 13 }, (_, i) => ({
    question: t(`q${i + 1}`),
    answer: t(`a${i + 1}`)
  }));

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        faqWrapperRef.current &&
        !faqWrapperRef.current.contains(event.target)
      ) {
        setActiveIndex(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    faqs.forEach((_, index) => {
      const el = contentRefs.current[index];
      if (el) {
        el.style.maxHeight = activeIndex === index ? el.scrollHeight + "px" : "0px";
      }
    });
  }, [activeIndex, faqs]);

  const toggleFAQ = (index) => {
    setActiveIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section id="faq">
      <h1 className="profile-title">{t('title')}</h1>
      <h2 className="faq-subtitle">{t('subtitle')}</h2>
      <div className="faq-container" ref={faqWrapperRef}>
        {faqs.map((faq, index) => (
          <div
            key={index}
            className={`faq-item ${activeIndex === index ? "active" : ""}`}
          >
            <div className="faq-question" onClick={() => toggleFAQ(index)}>
              {faq.question}
            </div>
            <div
              ref={(el) => (contentRefs.current[index] = el)}
              className="faq-answer"
            >
              <p dangerouslySetInnerHTML={{ __html: faq.answer }} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Faq;
