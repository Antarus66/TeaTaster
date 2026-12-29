import { defineConfig } from 'vitest/config';

import { aliases } from '#verification/aliases.mjs';

export default defineConfig({
  envDir: false,
  resolve: { alias: aliases },
  // One serial test includes the full month, mixed publications and account lifecycle.
  // Individual gateway calls still have their own ten-second deadline.
  test: { include: ['verification/api/live/gateway.test.mjs'], testTimeout: 300000 },
});
