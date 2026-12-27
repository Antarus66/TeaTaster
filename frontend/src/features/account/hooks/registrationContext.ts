import { createContext } from 'react';
import type { Discovery } from '@/features/account/types/session';

export const RegistrationContext = createContext<Discovery | undefined>(undefined);
