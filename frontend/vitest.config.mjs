import { defineConfig } from 'vitest/config';

import { aliases } from '#verification/aliases.mjs';

export default defineConfig({
  resolve: { alias: aliases },
  define: {
    'process.env.NEXT_PUBLIC_API_VALIDATION': JSON.stringify(
      process.env.NEXT_PUBLIC_API_VALIDATION ?? 'strict',
    ),
  },
  test: { include: ['{tests,src,verification/architecture}/**/*.test.{ts,tsx,js,jsx,mjs}'] },
});
