import { api, sendRequest } from '@/shared/http';
import type { Session } from '@/features/account/types/session';

export function readSession(): Promise<Session> {
  return api<Session>('session/');
}

export function endSession(): Promise<void> {
  return sendRequest('logout/', {});
}
