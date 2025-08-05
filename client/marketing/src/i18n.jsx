import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import accountheader_en from './locales/en/accountheader.json';
import accountheader_he from './locales/he/accountheader.json';
import contact_en from './locales/en/contact.json';
import contact_he from './locales/he/contact.json';
import faq_en from './locales/en/faq.json';
import faq_he from './locales/he/faq.json';
import footer_en from './locales/en/footer.json';
import footer_he from './locales/he/footer.json';
import header_en from './locales/en/header.json';
import header_he from './locales/he/header.json';
import home_en from './locales/en/home.json';
import home_he from './locales/he/home.json';
import login_en from './locales/en/login.json';
import login_he from './locales/he/login.json';
import mission_en from './locales/en/mission.json';
import mission_he from './locales/he/mission.json';
import myaccount_en from './locales/en/myaccount.json';
import myaccount_he from './locales/he/myaccount.json';
import profile_en from './locales/en/profile.json';
import profile_he from './locales/he/profile.json';
import quiz_en from './locales/en/quiz.json';
import quiz_he from './locales/he/quiz.json';
import register_en from './locales/en/register.json';
import register_he from './locales/he/register.json';
import testimonies_en from './locales/en/testimonies.json';
import testimonies_he from './locales/he/testimonies.json';
import therapists_en from './locales/en/therapists.json';
import therapists_he from './locales/he/therapists.json';
import terms_en from './locales/en/terms.json';
import terms_he from './locales/he/terms.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        accountheader: accountheader_en,
        contact: contact_en,
        faq: faq_en,
        footer: footer_en,
        header: header_en,
        home: home_en,
        login: login_en,
        mission: mission_en,
        myaccount: myaccount_en,
        profile: profile_en,
        quiz: quiz_en,
        register: register_en,
        testimonies: testimonies_en,
        therapists: therapists_en,
        terms: terms_en
      },
      he: {
        accountheader: accountheader_he,
        contact: contact_he,
        faq: faq_he,
        footer: footer_he,
        header: header_he,
        home: home_he,
        login: login_he,
        mission: mission_he,
        myaccount: myaccount_he,
        profile: profile_he,
        quiz: quiz_he,
        register: register_he,
        testimonies: testimonies_he,
        therapists: therapists_he,
        terms: terms_he
      }
    },
    lng: 'he', // default language: hebrew
    fallbackLng: 'he', // fallback if no translation found
    detection: {
      order: ['localStorage', 'navigator'], // detect from saved preference or browser
      lookupLocalStorage: 'i18nextLng',
      caches: ['localStorage'],
    },
    ns: [
      "accountheader", "contact", "faq", "footer", "header", "home",
      "login", "mission", "myaccount", "profile", "quiz", "register",
      "testimonies", "therapists"
    ],
    defaultNS: "header",
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;