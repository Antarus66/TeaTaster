import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useTranslation } from 'react-i18next';
import { options, languageFor, type Language } from '@/shared/i18n/format';
import { LanguagePicker } from '@/design-system/molecules/navigation/LanguagePicker/LanguagePicker';

function Example() {
  const { t, i18n } = useTranslation();
  const choose = (key: Language) => void i18n.changeLanguage(key);
  return (
    <LanguagePicker
      options={options}
      label={t('navbar.change-language')}
      value={languageFor(i18n.language).key}
      onSelect={choose}
    />
  );
}

const meta = {
  title: 'Molecules/Language picker',
  component: LanguagePicker,
  render: Example,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof LanguagePicker>;
export default meta;
type Story = StoryObj<typeof Example>;
export const NativeNames: Story = {};
export const CzechPhone: Story = { globals: { locale: 'cs', viewport: { value: 'phone' } } };
