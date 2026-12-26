import { useTranslation } from 'react-i18next';
import { LanguagePicker } from '@/design-system';
import { options, languageFor, type Language } from '@/shared/i18n/format';

export default function LangControls() {
  const { t, i18n } = useTranslation();
  const select = (key: Language) => void i18n.changeLanguage(key);
  return (
    <LanguagePicker
      options={options}
      value={languageFor(i18n.language).key}
      label={t('navbar.change-language')}
      onSelect={select}
    />
  );
}
