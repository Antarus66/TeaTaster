import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  workers: 1,
  use: { timezoneId: 'UTC', locale: 'en-GB' },
  outputDir: '../test-results/catalog',
});
