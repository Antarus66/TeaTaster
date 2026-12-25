import { createContext } from 'react';

import type { SignInProvider } from '@/design-system';

export const SignInContext = createContext<{
  status: 'loading' | 'ready' | 'failed';
  start: (provider: SignInProvider) => void;
  retry: () => void;
}>({
  status: 'loading',
  start: () => {},
  retry: () => {},
});
