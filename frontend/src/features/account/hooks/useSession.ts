import { createContext, useContext } from 'react';

import type { SignInProvider } from '@/design-system';
import type { Session, User } from '@/features/account/types/session';

export const SessionContext = createContext<{
  // Undefined while resolving, null for a guest and User for a member.
  user: User | null | undefined;
  featureFlags?: Session['feature_flags'];
  offeredProviders?: readonly SignInProvider[];
  emailActions?: { signIn: boolean; signUp: boolean; reset: boolean };
  failed: boolean;
  checking?: boolean;
  registrationPending?: boolean;
  erased?: boolean;
  onAccountErased?: () => void;
  refresh: () => void;
  login: () => void;
  logout: () => void;
}>({ user: undefined, failed: false, refresh: () => {}, login: () => {}, logout: () => {} });

export const useSession = () => useContext(SessionContext);
