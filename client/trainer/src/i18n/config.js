import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { choiceActionTranslations } from './translations/components/actionComponents/choiceAction';
import { linkActionTranslations } from './translations/components/actionComponents/linkAction';
import { linkToExistingConversationActionTranslations } from './translations/components/actionComponents/linkToExistingConversationAction';
import { endConversationActionTranslations } from './translations/components/actionComponents/endConversationAction';
import { fileUploadActionTranslations } from './translations/components/actionComponents/fileUploadAction';
import { imageUploadActionTranslations } from './translations/components/actionComponents/imageUploadAction';
import { chatGPTActionTranslations } from './translations/components/actionComponents/chatGPTAction';
import { messageActionTranslations } from './translations/components/actionComponents/messageAction';
import { openQuestionActionTranslations } from './translations/components/actionComponents/openQuestionAction';
import { loginTranslations } from './translations/pages/login';
import { testTranslations } from './translations/pages/test';
import { flowBuilderTranslations } from './translations/pages/flowBuilder';
import { subHeaderTranslations } from './translations/components/subHeader';
import { navigationSidebarTranslations } from './translations/components/navigationSidebar';
import { chatTranslations } from './translations/pages/chat';
import { chatTopicsTranslations } from './translations/components/chatTopics';
import { addNewFlowTranslations } from './translations/components/addNewFlow';
import { dashboardTranslations } from './translations/pages/dashboard';
import { profileTranslations } from './translations/pages/profile';
import { guidanceTableTranslations } from './translations/pages/guidanceTable';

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
          ...choiceActionTranslations.he,
          ...linkActionTranslations.he,
          ...linkToExistingConversationActionTranslations.he,
          ...endConversationActionTranslations.he,
          ...fileUploadActionTranslations.he,
          ...imageUploadActionTranslations.he,
          ...chatGPTActionTranslations.he,
          ...messageActionTranslations.he,
          ...openQuestionActionTranslations.he,
          ...loginTranslations.he,
          ...testTranslations.he,
          ...flowBuilderTranslations.he,
          ...subHeaderTranslations.he,
          ...navigationSidebarTranslations.he,
          ...chatTranslations.he,
          ...chatTopicsTranslations.he,
          ...addNewFlowTranslations.he,
          ...dashboardTranslations.he,
          ...profileTranslations.he,
          ...guidanceTableTranslations.he
        }
      },
      en: {
        translation: {
          ...choiceActionTranslations.en,
          ...linkActionTranslations.en,
          ...linkToExistingConversationActionTranslations.en,
          ...endConversationActionTranslations.en,
          ...fileUploadActionTranslations.en,
          ...imageUploadActionTranslations.en,
          ...chatGPTActionTranslations.en,
          ...messageActionTranslations.en,
          ...openQuestionActionTranslations.en,
          ...loginTranslations.en,
          ...testTranslations.en,
          ...flowBuilderTranslations.en,
          ...subHeaderTranslations.en,
          ...navigationSidebarTranslations.en,
          ...chatTranslations.en,
          ...chatTopicsTranslations.en,
          ...addNewFlowTranslations.en,
          ...dashboardTranslations.en,
          ...profileTranslations.en,
          ...guidanceTableTranslations.en
        }
      }
    }
  });

export default i18n; 