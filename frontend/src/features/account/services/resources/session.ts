import type { SessionResponseV2 } from '@/features/account/types/resources';
import { api, sendRequest, type ResponseObserver } from '@/shared/http';

export async function readSessionV2(onResponse?: ResponseObserver): Promise<SessionResponseV2> {
  const session = await api<SessionResponseV2>('session/', undefined, 'GET', {
    version: 'v2',
    onResponse,
  });

  if (!session.csrf || (session.user !== null && !session.user?.id)) {
    throw Error('Incomplete session bootstrap');
  }

  return session;
}

export function endSessionV2(onResponse?: ResponseObserver): Promise<void> {
  return sendRequest('session/', undefined, 'DELETE', { version: 'v2', onResponse });
}
