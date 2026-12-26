import type { StorybookConfig } from '@storybook/nextjs-vite';

import { aliases } from '#verification/aliases.mjs';

const config: StorybookConfig = {
  framework: '@storybook/nextjs-vite',
  stories: ['../{stories,src}/**/*.stories.tsx'],

  async viteFinal(config) {
    const { mergeConfig } = await import('vite');

    return mergeConfig(config, {
      resolve: { alias: aliases },
    });
  },

  core: { disableTelemetry: true },
};

export default config;
