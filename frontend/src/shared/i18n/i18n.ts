import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import * as enLocale from '@/shared/i18n/locales/en.json';
import * as uaLocale from '@/shared/i18n/locales/ua.json';

i18n
  .use(initReactI18next) // passes i18n down to react-i18next
  .init({
    resources: {
      en: {
        translation: enLocale,
      },
      ua: {
        translation: uaLocale,
      },
    },
    supportedLngs: ['en', 'ua'],
    lng: 'en',
    fallbackLng: ['en', 'ua'],
    interpolation: {
      escapeValue: false, // react already safes from xss => https://www.i18next.com/translation-function/interpolation#unescape
    },
  });

export default i18n;

const languageKey = 'tea.language';
export const languages = ['en', 'ua'] as const;
type Language = (typeof languages)[number];

export function selectLanguage(language: Language) {
  try {
    localStorage.setItem(languageKey, language);
  } catch {
    // The current page can still switch languages if storage is blocked.
  }
  void i18n.changeLanguage(language);
}

export function restoreLanguage() {
  const updateDocument = (language: string) => {
    document.documentElement.lang = language === 'ua' ? 'uk' : 'en';
  };
  i18n.on('languageChanged', updateDocument);
  updateDocument(i18n.language);
  try {
    const saved = localStorage.getItem(languageKey);

    if (saved && languages.some((lang) => lang === saved) && saved !== i18n.language) {
      void i18n.changeLanguage(saved);
    }
  } catch {
    // Use the initial language if storage is blocked.
  }

  return () => {
    i18n.off('languageChanged', updateDocument);
  };
}
