import type { StorybookConfig } from '@storybook/nextjs-vite';

import { aliases } from '#verification/aliases.mjs';

const config: StorybookConfig = {
  framework: '@storybook/nextjs-vite',
  staticDirs: [{ from: '../public/styles', to: '/styles' }],
  stories: ['../{stories,src}/**/*.stories.tsx'],

  storySorts: [
    {
      order: [
        'Foundations',
        'Atoms',
        'Molecules',
        'Organisms',
        'Templates',
        'Pages',
        'Tea views',
        ['Wheel catalog', '*'],
      ],
    },
  ],

  async viteFinal(config) {
    const { mergeConfig } = await import('vite');

    return mergeConfig(config, {
      resolve: { alias: aliases },
      define: {
        'process.env.NEXT_PUBLIC_API_VALIDATION': JSON.stringify(
          process.env.NEXT_PUBLIC_API_VALIDATION ?? 'strict',
        ),
      },
    });
  },

  core: { disableTelemetry: true },
};

export default config;
