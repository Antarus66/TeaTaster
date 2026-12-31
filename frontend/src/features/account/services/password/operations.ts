import { api } from '@/shared/http';

import type {
  ChangeBody,
  LoginBody,
  PasswordOutcome,
  ProofBody,
  ResetBody,
  SignupBody,
  VerifyBody,
} from '@/features/account/types/password';

const prefix = 'account/auth/';

export const signUpWithEmail = (body: SignupBody, signal?: AbortSignal): Promise<PasswordOutcome> =>
  api<PasswordOutcome>(prefix + 'signup/', body, 'POST', { signal });

export const signInWithEmail = (body: LoginBody, signal?: AbortSignal): Promise<PasswordOutcome> =>
  api<PasswordOutcome>(prefix + 'sign-in/', body, 'POST', { signal });

export const inspectEmailLink = (key: string, signal?: AbortSignal): Promise<PasswordOutcome> =>
  api<PasswordOutcome>(prefix + 'verify-email/', undefined, 'GET', {
    signal,
    mailKey: { header: 'X-Email-Verification-Key', value: key },
  });

export const confirmEmail = (body: VerifyBody, signal?: AbortSignal): Promise<PasswordOutcome> =>
  api<PasswordOutcome>(prefix + 'verify-email/', body, 'POST', { signal });

export const requestPasswordReset = (
  body: ResetBody,
  signal?: AbortSignal,
): Promise<PasswordOutcome> =>
  api<PasswordOutcome>(prefix + 'password-reset/', body, 'POST', { signal });

export const inspectPasswordLink = (key: string, signal?: AbortSignal): Promise<PasswordOutcome> =>
  api<PasswordOutcome>(prefix + 'password-reset/confirm/', undefined, 'GET', {
    signal,
    mailKey: { header: 'X-Password-Reset-Key', value: key },
  });

export const resetPassword = (body: ChangeBody, signal?: AbortSignal): Promise<PasswordOutcome> =>
  api<PasswordOutcome>(prefix + 'password-reset/confirm/', body, 'POST', { signal });

export const verifyPassword = (body: ProofBody, signal?: AbortSignal): Promise<PasswordOutcome> =>
  api<PasswordOutcome>(prefix + 'reauthenticate/', body, 'POST', { signal });
