import { defineConfig } from 'vitest/config';

import { aliases } from '#verification/aliases.mjs';

export default defineConfig({
  envDir: false,
  resolve: { alias: aliases },
  test: { include: ['verification/api/live/gateway.test.mjs'], testTimeout: 120000 },
});
