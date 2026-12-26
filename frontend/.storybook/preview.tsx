import type { Preview } from '@storybook/nextjs-vite';
import { createInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import { useEffect, useMemo, type ReactNode } from 'react';

import { TeaThemeProvider } from '@/design-system/theme/theme';
import '@/design-system/tokens/fonts/fonts.css';
import '@/design-system/tokens/tokens.css';
import '@/styles/globals.css';
import en from '@/shared/i18n/locales/en.json';
import ua from '@/shared/i18n/locales/ua.json';

function Providers({ language, children }: { language: string; children: ReactNode }) {
  const instance = useMemo(() => {
    const local = createInstance();
    void local.init({
      resources: { en: { translation: en }, ua: { translation: ua } },
      lng: language,
      fallbackLng: 'en',
      interpolation: { escapeValue: false },
    });

    return local;
  }, [language]);

  useEffect(() => {
    document.documentElement.lang = language === 'ua' ? 'uk' : 'en';
  }, [language]);

  return (
    <TeaThemeProvider>
      <I18nextProvider i18n={instance}>{children}</I18nextProvider>
    </TeaThemeProvider>
  );
}

const preview: Preview = {
  globalTypes: {
    locale: {
      description: 'Interface language',
      toolbar: {
        icon: 'globe',
        items: [
          { value: 'en', title: 'English' },
          { value: 'ua', title: 'Українська' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { locale: 'en' },
  parameters: {
    viewport: {
      options: {
        desktop: { name: 'Desktop', styles: { width: '1440px', height: '900px' } },
        phone: { name: 'Phone', styles: { width: '390px', height: '844px' } },
      },
    },
    options: {
      storySort: {
        order: ['Foundations', 'Atoms', 'Molecules', 'Organisms', 'Templates', 'Pages'],
      },
    },
    nextjs: { router: { pathname: '/' } },
  },
  decorators: [
    (Story, ctx) => (
      <Providers language={ctx.globals.locale}>
        <Story />
      </Providers>
    ),
  ],
};

export default preview;
