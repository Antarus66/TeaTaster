import { command, navigate } from '@/shared/http';
import type { Discovery, Session } from '@/features/account/types/session';

const sources = new WeakMap<Session, Discovery>();

function discover(): Promise<Discovery> {
  return navigate<Discovery>('v2_session');
}

export async function readSession(): Promise<Session> {
  const source = await discover();
  sources.set(source.data, source);
  return source.data;
}

export function termsSource(session: Session): Discovery | undefined {
  const source = sources.get(session);
  return source?._links.terms ? source : undefined;
}

export async function endSession(session: Session): Promise<void> {
  const from = sources.get(session);

  if (!from) throw Error('Session no longer available');

  return command('v2_delete_session', { relation: 'sign-out', from });
}
