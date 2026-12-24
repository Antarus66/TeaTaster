import type { StorybookConfig } from '@storybook/nextjs-vite';

const config: StorybookConfig = {
  framework: '@storybook/nextjs-vite',
  stories: ['../{stories,components,design-system,src}/**/*.stories.tsx'],
  async viteFinal(config) {
    const { mergeConfig } = await import('vite');
    return mergeConfig(config, {
      resolve: { alias: { '@': new URL('../src', import.meta.url).pathname } },
    });
  },
  core: { disableTelemetry: true },
};
export default config;
