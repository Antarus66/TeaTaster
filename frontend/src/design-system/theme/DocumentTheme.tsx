import createCache from '@emotion/cache';
import { CacheProvider } from '@emotion/react';
import { useState, type ReactNode } from 'react';

import { TeaThemeProvider } from '@/design-system/theme/theme';

// Next uses this same marker for styles loaded on client transitions. Only the
// server render receives a prop. A later route can never set the document nonce.
export function DocumentTheme({ children, nonce }: { children: ReactNode; nonce?: string }) {
  const [cache] = useState(() =>
    createCache({
      key: 'tea',
      nonce:
        typeof document === 'undefined'
          ? nonce
          : document.head.querySelector('noscript[data-n-css]')?.getAttribute('data-n-css') ||
            undefined,
    }),
  );

  return (
    <CacheProvider value={cache}>
      <TeaThemeProvider>{children}</TeaThemeProvider>
    </CacheProvider>
  );
}
