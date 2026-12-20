import type { StorybookConfig } from '@storybook/nextjs-vite';

const config: StorybookConfig = {
  framework: '@storybook/nextjs-vite',
  stories: ['../{stories,components,design-system}/**/*.stories.tsx'],
  core: { disableTelemetry: true },
};
export default config;
