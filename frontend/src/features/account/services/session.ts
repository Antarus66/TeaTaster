import { api, command, navigate, sendRequest, usingControls } from '@/shared/http';
import type { Discovery, Session } from '@/features/account/types/session';

const sources = new WeakMap<Session, Discovery>();

function discover(): Promise<Discovery> {
  return navigate<Discovery>('v2_session');
}

export async function readSession(): Promise<Session> {
  if (usingControls()) {
    const source = await discover();
    sources.set(source.data, source);
    return source.data;
  }

  return api<Session>('session/');
}

export async function endSession(session: Session): Promise<void> {
  if (usingControls()) {
    const from = sources.get(session);

    if (!from) throw Error('Session no longer available');

    return command('v2_delete_session', { relation: 'sign-out', from });
  }

  return sendRequest('logout/', {});
}
