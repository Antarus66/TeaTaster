import { createContext, useContext } from 'react';

import type { User } from '@/features/account/types/session';

export const SessionContext = createContext<{
  // Undefined while resolving, null for a guest and User for a member.
  user: User | null | undefined;
  failed: boolean;
  refresh: () => void;
  login: () => void;
  logout: () => void;
}>({ user: undefined, failed: false, refresh: () => {}, login: () => {}, logout: () => {} });

export const useSession = () => useContext(SessionContext);
