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

export function offeredProviders(session: Session) {
  const actions = sources.get(session)?._actions;
  const providers = ['google', 'facebook', 'github'] as const;
  return providers.filter((provider) => actions && Object.hasOwn(actions, 'sign-in-' + provider));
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
