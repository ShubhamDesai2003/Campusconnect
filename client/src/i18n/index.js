import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Import translation files
import enTranslations from './translations/en.json';
import esTranslations from './translations/es.json';
import hiTranslations from './translations/hi.json';
import ptTranslations from './translations/pt.json';
import zhTranslations from './translations/zh.json';
import frTranslations from './translations/fr.json';

const resources = {
  en: {
    translation: enTranslations
  },
  es: {
    translation: esTranslations
  },
  hi: {
    translation: hiTranslations
  },
  pt: {
    translation: ptTranslations
  },
  zh: {
    translation: zhTranslations
  },
  fr: {
    translation: frTranslations
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en', // default language
    fallbackLng: 'en',
    debug: false,
    
    interpolation: {
      escapeValue: false, // not needed for react as it escapes by default
    },
    
    // React i18next special options
    react: {
      useSuspense: false,
    },
  });

export default i18n;