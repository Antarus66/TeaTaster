export function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw Error('Malformed controls');
  }

  return Object.fromEntries(Object.entries(value));
}

export function only(target: Record<string, unknown>, keys: string[]) {
  if (Object.keys(target).length !== keys.length || keys.some((k) => !Object.hasOwn(target, k))) {
    throw Error('Unexpected control fields');
  }
}

export type Observation = {
  epoch: number;
  operation: string;
  subject?: number | string;
  href: string;
  tag: string | null;
  controls: Record<string, unknown>;
};

const observations = new WeakMap<object, Observation>();
let discovery: Observation | undefined;
let owner: string | symbol | undefined;
let generation = 0;
let sequence = 0;
let pending: Promise<unknown> | undefined;
let csrf = '';

export function resetDiscovery() {
  generation++;
  sequence++;
  discovery = undefined;
  pending = undefined;
  owner = undefined;
  csrf = '';
}

function sessionOwner(user: unknown, links: unknown) {
  if (user === null) {
    // Pending registrations expose no stable identity. Even an unchanged terms
    // link can now belong to another applicant after a provider callback.
    return Object.hasOwn(record(links), 'terms') ? Symbol('registration') : undefined;
  }

  const { id } = record(user);

  if (typeof id !== 'string' || !id) throw Error('Invalid session');

  return id;
}

export function beginSession<T>(read: () => Promise<T>) {
  const ticket = ++sequence;
  const task = read()
    .then((value) => {
      if (ticket !== sequence) throw Error('Outdated session');

      const envelope = record(value);
      const data = record(envelope.data);
      const identity = sessionOwner(data.user, envelope._links);

      if (typeof data.csrf !== 'string' || !data.csrf) throw Error('Invalid session');

      if (identity !== owner || !discovery) generation++;

      owner = identity;
      csrf = data.csrf;
      discovery = {
        controls: structuredClone(envelope),
        epoch: generation,
        operation: 'v2_session',
        href: '/api/v2/session/',
        tag: null,
      };

      if (value && typeof value === 'object') observations.set(value, discovery);

      return value;
    })
    .catch((error: unknown) => {
      if (ticket === sequence) resetDiscovery();

      throw error;
    })
    .finally(() => {
      if (ticket === sequence) pending = undefined;
    });
  pending = task;
  return task;
}

export async function observation(from?: object) {
  const initial = discovery;

  // Parent and child effects may start discovery and wheel reads in either order.
  if (!discovery && !pending) await Promise.resolve();

  while (pending) await pending;

  if (initial) assertCurrent(initial);

  const context = from ? observations.get(from) : discovery;

  if (!context || context.epoch !== generation || !discovery) throw Error('Refresh this view');

  return { context, csrf };
}

export function published(
  source: Observation,
  value: unknown,
  target: Omit<Observation, 'epoch' | 'controls'>,
) {
  assertCurrent(source);

  if (!value || typeof value !== 'object') throw Error('Missing representation');

  observations.set(value, {
    ...target,
    epoch: generation,
    controls: structuredClone(record(value)),
  });
}

export async function confirmOwner(source: Observation, logout = false) {
  // A focus or cross-tab identity check may have started during a write.
  // Do not acknowledge that write until the check has finished.
  while (pending) await pending;

  if (logout && discovery && !owner) return;

  assertCurrent(source);
}

export function matchesOwner(value: unknown) {
  return typeof owner === 'string' && value === owner;
}

export function assertCurrent(source: Observation) {
  if (source.epoch !== generation) throw Error('Account changed');
}

export function observedTag(value: object) {
  const source = observations.get(value);

  if (!source || !source.tag) throw Error('Missing representation proof');

  assertCurrent(source);
  return source.tag;
}

export function providerTarget(name: string, next: string) {
  if (
    !discovery ||
    owner ||
    !['github', 'google', 'facebook'].includes(name) ||
    !['/', '/collection', '/new-degustation', '/membership/invitation'].includes(next)
  ) {
    throw Error('Unsupported sign-in');
  }

  const action = record(record(discovery.controls._actions)['sign-in-' + name]);
  only(action, ['href', 'method', 'type', 'input', 'requires', 'values']);
  only(record(action.values), []);

  if (
    action.href !== '/accounts/' + name + '/login/' ||
    action.method !== 'POST' ||
    action.input !== 'sign-in' ||
    action.type !== 'application/x-www-form-urlencoded' ||
    JSON.stringify(action.requires) !== '["csrf"]'
  ) {
    throw Error('Invalid sign-in');
  }

  return action.href;
}

export async function verificationTarget(from: object, purpose: 'delete' | 'export') {
  const { context, csrf } = await observation(from);
  assertCurrent(context);
  const data = record(context.controls.data);

  if (
    context.operation !== 'v2_account' ||
    !owner ||
    data.id !== owner ||
    typeof data.method !== 'string' ||
    !['github', 'google', 'facebook', 'password'].includes(data.method)
  ) {
    throw Error('Refresh your account');
  }

  const action = record(record(context.controls._actions)['verify-' + purpose]);
  only(action, ['href', 'method', 'type', 'input', 'requires', 'values']);
  const values = record(action.values);
  only(values, ['purpose', 'next']);

  const password = data.method === 'password';
  const href = password
    ? '/api/v2/account/auth/reauthenticate/'
    : '/accounts/' + data.method + '/login/';
  const input = password ? 'verify-password' : 'verify';
  const type = password ? 'application/json' : 'application/x-www-form-urlencoded';

  if (
    action.href !== href ||
    action.method !== 'POST' ||
    action.input !== input ||
    action.type !== type ||
    JSON.stringify(action.requires) !== '["csrf"]' ||
    values.purpose !== purpose ||
    values.next !== '/account'
  ) {
    throw Error('Invalid verification');
  }

  return { href: action.href, csrf, next: values.next, purpose };
}
