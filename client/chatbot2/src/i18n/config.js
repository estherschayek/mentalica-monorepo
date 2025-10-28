import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { chatTranslations } from './translations/pages/chat';
import { chatTopicsTranslations } from './translations/components/chatTopics';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'he',
    lng: 'he', // Force Hebrew as default
    debug: process.env.NODE_ENV === 'development',
    
    detection: {
      order: ['htmlTag', 'localStorage', 'sessionStorage', 'navigator', 'querystring'],
      lookupLocalStorage: 'i18nextLng',
      lookupSessionStorage: 'i18nextLng',
      caches: ['localStorage', 'sessionStorage'],
    },
    
    interpolation: {
      escapeValue: false, // not needed for react as it escapes by default
    },

    resources: {
      he: {
        translation: {
          ...chatTranslations.he,
          ...chatTopicsTranslations.he
        }
      },
      en: {
        translation: {
          ...chatTranslations.en,
          ...chatTopicsTranslations.en
        }
      }
    }
  });

export default i18n; 