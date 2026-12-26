import type { Preview } from '@storybook/nextjs-vite';
import { createInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import { useEffect, useMemo, type ReactNode } from 'react';

import { TeaThemeProvider } from '@/design-system/theme/theme';
import '@/design-system/tokens/fonts/fonts.css';
import '@/design-system/tokens/tokens.css';
import '@/styles/globals.css';
import { languageFor, options, resources } from '@/shared/i18n/format';

function Providers({ language, children }: { language: string; children: ReactNode }) {
  const instance = useMemo(() => {
    const local = createInstance();
    void local.init({
      resources,
      lng: language,
      fallbackLng: 'en',
      interpolation: { escapeValue: false },
    });

    return local;
  }, [language]);

  useEffect(() => {
    const sync = (value: string) => {
      document.documentElement.lang = languageFor(value).lang;
    };
    sync(instance.language);
    instance.on('languageChanged', sync);
    return () => {
      instance.off('languageChanged', sync);
    };
  }, [instance]);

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
        items: options.map(({ key, name }) => ({ value: key, title: name })),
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
