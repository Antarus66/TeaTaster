import { api, command, navigate, sendRequest, usingControls } from '@/shared/http';
import type { Discovery, Session } from '@/features/account/types/session';

function discover(): Promise<Discovery> {
  return navigate<Discovery>('v2_session');
}

export async function readSession(): Promise<Session> {
  if (usingControls()) return (await discover()).data;

  return api<Session>('session/');
}

export function endSession(): Promise<void> {
  if (usingControls()) return command('v2_delete_session', { relation: 'sign-out' });

  return sendRequest('logout/', {});
}
