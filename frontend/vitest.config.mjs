import { defineConfig } from 'vitest/config';

import { aliases } from '#verification/aliases.mjs';

export default defineConfig({
  resolve: { alias: aliases },
  test: { include: ['{tests,src,verification/architecture}/**/*.test.{ts,tsx,js,jsx,mjs}'] },
});
