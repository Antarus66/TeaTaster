import { defineConfig } from '@playwright/test';

// The offline catalog has no shared server or database. Keep local runs serial.
const parallel = process.env.TEA_PARALLEL_CATALOG === '1';

export default defineConfig({
  testDir: '.',
  workers: parallel ? 2 : 1,
  fullyParallel: parallel,
  use: { timezoneId: 'UTC', locale: 'en-GB' },
  outputDir: '../test-results/catalog',
});
