import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  testMatch: 'boards.spec.mjs',
  workers: 2,
  outputDir: '../test-results/boards',
  use: {
    browserName: 'chromium',
    deviceScaleFactor: 1,
    timezoneId: 'UTC',
    locale: 'en-GB',
    colorScheme: 'light',
    reducedMotion: 'reduce',
  },
});
