import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { languageFor, languages, resources } from '@/shared/i18n/format';

export { languages };

void i18n.use(initReactI18next).init({
  resources,
  supportedLngs: languages,
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default i18n;

const languageKey = 'tea.language';

export function restoreLanguage() {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(languageKey);
  } catch {
    // Default to English when the preference is unreadable.
  }
  const initial = languageFor(saved);
  document.documentElement.lang = initial.lang;

  if (initial.key !== i18n.language) void i18n.changeLanguage(initial.key);

  const updateDocument = (language: string) => {
    const { key, lang } = languageFor(language);
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(languageKey, key);
    } catch {
      // The current page can still switch languages.
    }
  };
  i18n.on('languageChanged', updateDocument);
  return () => {
    i18n.off('languageChanged', updateDocument);
  };
}
