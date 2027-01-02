import { afterEach, expect, test, vi } from 'vitest';
import { command, navigate } from '@/shared/http/client';
import {
  observation,
  providerTarget,
  resetDiscovery,
  verificationTarget,
} from '@/shared/http/navigation/session';

const media = 'application/vnd.tea-taster+json';
const base = '/api/v2/';
const href = (value: string) => ({ href: base + value });
const post = (value: string, input: string) => ({
  ...href(value),
  input,
  method: 'POST',
  type: 'application/json',
  requires: ['csrf'],
  values: {},
});
const member = {
  data: {
    user: {
      id: 'b692fbee-dece-4ba2-93e6-7a82aefffe42',
      name: 'Tea',
      image: null,
      membership: { key: 'free', name: 'Free', benefits: [], ends_at: null, fallback: null },
      premium_styles: false,
      role: 'member',
    },
    csrf: 'proof',
  },
  _links: {
    'current-wheel': href('wheels/current/'),
    wheel: href('wheels/{id}/'),
    teas: href('teas/{?archived}'),
    terms: href('account/terms/'),
    account: href('account/'),
    membership: href('membership/'),
    'tea-types': href('tea-types/'),
    timeline: href('tastings/{?aroma,end,name,page,producer,rating,start,type,zone}'),
    tasting: href('tastings/{id}/'),
    trash: href('trash/'),
  },
  _actions: {
    'create-tea': post('teas/', 'create-tea'),
    'save-tasting': post('tastings/', 'save-tasting'),
    'sign-out': { ...post('session/', 'sign-out'), type: 'none', method: 'DELETE' },
  },
};
const respond = (value: unknown, type = media) =>
  new Response(JSON.stringify(value), { headers: { 'Content-Type': type } });
const mock = vi.fn<typeof fetch>();
function entry(value: unknown = member) {
  vi.stubGlobal('fetch', mock);
  mock.mockResolvedValueOnce(respond(value));
  return navigate<object>('v2_session');
}
afterEach(() => {
  resetDiscovery();
  mock.mockReset();
  vi.unstubAllGlobals();
});

test('rejects plain, malformed and ambiguous controls before dispatch', async () => {
  vi.stubGlobal('fetch', mock);
  mock.mockResolvedValueOnce(respond(member.data, 'application/json'));
  await expect(navigate('v2_session')).rejects.toThrow();
  mock.mockResolvedValueOnce(
    new Response(JSON.stringify(member).replace('"_links":', '"_links": {}, "_links":'), {
      headers: { 'Content-Type': media },
    }),
  );
  await expect(navigate('v2_session')).rejects.toThrow();

  for (const href of [
    '//example.com/',
    '/api/v2/teas/#',
    '/api/v2/teas/../teas/',
    '/api/v2/tastings/',
    '/api/v2/teas/?x=1',
  ]) {
    const page = structuredClone(member);
    page._actions['create-tea'].href = href;
    await entry(page);
    const count = mock.mock.calls.length;
    await expect(
      navigate('v2_create_tea', { relation: 'create-tea', body: { type: 1, name: 'T' } }),
    ).rejects.toThrow();
    expect(mock).toHaveBeenCalledTimes(count);
  }
});

test('discards controls on logout and does not send an implicit body', async () => {
  await entry({ ...member, _links: { ...member._links, help: { href: 'https://example.org/' } } });
  await expect(navigate('v2_tea_types', { relation: 'help' })).rejects.toThrow();
  expect(mock).toHaveBeenCalledTimes(1);
  mock.mockResolvedValueOnce(new Response(null, { status: 204 }));
  await command('v2_delete_session', { relation: 'sign-out' });
  expect(mock).toHaveBeenLastCalledWith(
    base + 'session/',
    expect.objectContaining({ method: 'DELETE', body: undefined, redirect: 'error' }),
  );
  await expect(navigate('v2_tea_types', { relation: 'tea-types' })).rejects.toThrow();
  expect(mock).toHaveBeenCalledTimes(2);
});

test('accepts only configured, exact provider forms', async () => {
  const provider = {
    ...post('unused', 'sign-in'),
    href: '/accounts/github/login/',
    type: 'application/x-www-form-urlencoded',
  };
  const guest = {
    data: { user: null, csrf: 'proof' },
    _links: { wheel: member._links.wheel, 'current-wheel': member._links['current-wheel'] },
    _actions: { 'sign-in-github': provider },
  };
  await entry(guest);
  expect(providerTarget('github', '/')).toBe(provider.href);
  expect(() => providerTarget('google', '/')).toThrow();
  expect(() => providerTarget('github', '//example.org')).toThrow();
});

test('rejects unregistered template, changed record and superseded responses', async () => {
  const changed = structuredClone(member);
  changed._links.tasting.href = base + 'tastings/2/';
  await entry(changed);
  await expect(navigate('v2_tasting_detail', { relation: 'tasting', id: 1 })).rejects.toThrow();
  expect(mock).toHaveBeenCalledTimes(1);
  const pending = Promise.withResolvers<Response>();
  mock.mockReturnValueOnce(pending.promise);
  const request = navigate('v2_tea_types', { relation: 'tea-types' });
  await Promise.resolve();
  await entry({
    ...member,
    data: {
      ...member.data,
      user: { ...member.data.user, id: 'cbb0125a-1cf7-4e3a-a21a-330fe101ec69' },
    },
  });
  pending.resolve(respond({ data: [], _links: { self: href('tea-types/') }, _actions: {} }));
  await expect(request).rejects.toThrow('Account changed');
});

test('refuses unbound continuations and forwards an abort signal', async () => {
  await entry();
  const controller = new AbortController();
  const types = { data: [], _links: { self: href('tea-types/') }, _actions: {} };
  mock.mockResolvedValueOnce(respond(types));
  await expect(
    navigate('v2_tea_types', { relation: 'tea-types', signal: controller.signal }),
  ).resolves.toEqual(types);
  expect(mock).toHaveBeenLastCalledWith(
    base + 'tea-types/',
    expect.objectContaining({ signal: controller.signal, credentials: 'same-origin' }),
  );
  await expect(navigate('v2_teas', { relation: 'next', from: types })).rejects.toThrow();
  await expect(
    navigate('v2_timeline', { relation: 'timeline', query: { notes: 'private' } }),
  ).rejects.toThrow();
  expect(mock).toHaveBeenCalledTimes(2);
});

test('public entry never attaches cookies or CSRF and rejects extra path segments', async () => {
  vi.stubGlobal('fetch', mock);
  document.cookie = 'csrftoken=private';
  await expect(navigate('v2_public_tasting', { token: '../token' })).rejects.toThrow();
  mock.mockResolvedValueOnce(
    new Response(null, { status: 302, headers: { Location: base + 'session/' } }),
  );
  await expect(navigate('v2_public_tasting', { token: 'example' })).rejects.toThrow();
  expect(mock).toHaveBeenCalledExactlyOnceWith(
    base + 'public/tastings/example/',
    expect.objectContaining({ credentials: 'omit', headers: { Accept: media }, redirect: 'error' }),
  );
});

test('binds a row proof to its own ID before attaching CSRF in every mode', async () => {
  await entry();
  const page = {
    data: {
      results: [{ id: 7, name: 'Tea', type: 1, type_name: 'Green', archived_at: null }],
      next: null,
    },
    _actions: {},
    _links: { self: href('teas/') },
    _items: {
      '7': {
        _links: { self: href('teas/7/') },
        _actions: {
          'edit-tea': {
            ...post('teas/7/', 'edit-tea'),
            method: 'PATCH',
            requires: ['csrf', 'if-match'],
            validator: '"tag"',
          },
          archive: {
            ...post('teas/8/', 'archive'),
            method: 'PATCH',
            requires: ['csrf', 'if-match'],
            validator: '"tag"',
            values: { archive: true },
          },
        },
      },
    },
  };
  mock.mockResolvedValueOnce(respond(page));
  const from = await navigate<object>('v2_teas', { relation: 'teas' });
  await expect(navigate('v2_update_tea', { from, relation: 'archive', id: 7 })).rejects.toThrow();
  expect(mock).toHaveBeenCalledTimes(2);
  mock.mockResolvedValueOnce(new Response(null, { status: 302 }));
  await expect(
    navigate('v2_update_tea', { from, relation: 'edit-tea', body: { name: 'Spring' }, id: 7 }),
  ).rejects.toThrow();
  expect(mock).toHaveBeenLastCalledWith(
    base + 'teas/7/',
    expect.objectContaining({
      method: 'PATCH',
      headers: expect.objectContaining({
        'If-Match': '"tag"',
        'X-CSRFToken': 'proof',
        Accept: media,
      }),
    }),
  );
  resetDiscovery();
  await entry();
  await expect(
    navigate('v2_update_tea', { from, relation: 'edit-tea', body: { name: 'Tea' }, id: 7 }),
  ).rejects.toThrow();
  expect(mock).toHaveBeenCalledTimes(4);
});

test('a session bound to the displayed owner cannot authorize work after another discovery', async () => {
  const session = await entry();

  if (!session || typeof session !== 'object') throw Error('Expected an observation');

  await entry({
    ...member,
    data: {
      ...member.data,
      user: { ...member.data.user, id: 'cbb0125a-1cf7-4e3a-a21a-330fe101ec69' },
    },
  });
  await expect(
    navigate('v2_create_tea', {
      relation: 'create-tea',
      body: { type: 1, name: 'T' },
      from: session,
    }),
  ).rejects.toThrow();
  expect(mock).toHaveBeenCalledTimes(2);
});

test('a pending identity refresh fences even the response of an earlier request', async () => {
  await entry();
  const types = Promise.withResolvers<Response>();
  const identity = Promise.withResolvers<Response>();
  mock.mockReturnValueOnce(types.promise).mockReturnValueOnce(identity.promise);
  const result = navigate('v2_tea_types', { relation: 'tea-types' });
  await Promise.resolve();
  const refresh = navigate('v2_session');
  types.resolve(respond({ data: [], _links: { self: href('tea-types/') }, _actions: {} }));
  await new Promise((resolve) => setTimeout(resolve, 1));
  identity.resolve(
    respond({
      ...member,
      data: {
        ...member.data,
        user: { ...member.data.user, id: 'cbb0125a-1cf7-4e3a-a21a-330fe101ec69' },
      },
    }),
  );
  await refresh;
  await expect(result).rejects.toThrow();
});

test('never rebinds a queued default action to a different owner', async () => {
  await entry();
  const identity = Promise.withResolvers<Response>();
  mock.mockReturnValueOnce(identity.promise);
  const refresh = navigate('v2_session');
  const write = navigate('v2_create_tea', { relation: 'create-tea', body: { type: 1, name: 'T' } });
  identity.resolve(
    respond({
      ...member,
      data: {
        ...member.data,
        user: { ...member.data.user, id: 'cbb0125a-1cf7-4e3a-a21a-330fe101ec69' },
      },
    }),
  );
  await refresh;
  await expect(write).rejects.toThrow();
  expect(mock).toHaveBeenCalledTimes(2);
});

test('suspends earlier authority after a failed refresh', async () => {
  await entry();
  mock.mockRejectedValueOnce(Error('offline'));
  await expect(navigate('v2_session')).rejects.toThrow();
  await expect(navigate('v2_tea_types', { relation: 'tea-types' })).rejects.toThrow();
  expect(mock).toHaveBeenCalledTimes(2);
});

test('a guest refresh after logout still acknowledges the completed deletion', async () => {
  await entry();
  const result = Promise.withResolvers<Response>();
  mock.mockReturnValueOnce(result.promise);
  const logout = command('v2_delete_session', { relation: 'sign-out' });
  await Promise.resolve();
  await entry({
    data: { user: null, csrf: 'guest' },
    _links: { wheel: member._links.wheel, 'current-wheel': member._links['current-wheel'] },
    _actions: {},
  });
  result.resolve(new Response(null, { status: 204 }));
  await expect(logout).resolves.toBeUndefined();
});

function accountOffer() {
  const identity = member.data.user;
  return {
    data: {
      id: identity.id,
      name: identity.name,
      email: null,
      method: 'github',
      receipt: null,
      protected: false,
    },
    _links: { self: href('account/') },
    _actions: {
      'verify-export': {
        ...post('unused', 'verify'),
        type: 'application/x-www-form-urlencoded',
        href: '/accounts/github/login/',
        values: { next: '/account', purpose: 'export' },
      },
      'delete-account': {
        ...post('account/', 'delete-account'),
        method: 'DELETE',
        values: { confirmation: 'a'.repeat(64) },
      },
    },
  };
}

test('erasure requires an observed confirmation and discards all controls on a single 204', async () => {
  await entry();
  const offer = accountOffer();
  mock.mockResolvedValueOnce(respond(offer));
  const from = await navigate<object>('v2_account', { relation: 'account' });
  expect(await verificationTarget(from, 'export')).toEqual({
    href: '/accounts/github/login/',
    purpose: 'export',
    next: '/account',
    csrf: 'proof',
  });
  await expect(verificationTarget(from, 'delete')).rejects.toThrow();
  const relation = 'delete-account';
  const body = { confirm: true, confirmation: offer._actions[relation].values.confirmation };

  for (const invalid of [
    { ...body, confirm: false },
    { ...body, owner: 'foreign' },
    { ...body, confirmation: 'b'.repeat(64) },
  ]) {
    await expect(command('v2_delete_account', { from, relation, body: invalid })).rejects.toThrow();
  }

  expect(mock).toHaveBeenCalledTimes(2);
  mock.mockResolvedValueOnce(new Response(null, { status: 204 }));
  await command('v2_delete_account', { from, relation, body });
  expect(mock).toHaveBeenLastCalledWith(
    base + 'account/',
    expect.objectContaining({ method: 'DELETE', body: JSON.stringify(body) }),
  );
  await expect(command('v2_delete_account', { from, relation, body })).rejects.toThrow();
  expect(mock).toHaveBeenCalledTimes(3);
});

test('verification rejects foreign form actions, cloned controls and session replacement', async () => {
  await entry();
  const offer = accountOffer();
  offer._actions['verify-export'].href = '//fake.example/login/';
  mock.mockResolvedValueOnce(respond(offer));
  const from = await navigate<object>('v2_account', { relation: 'account' });
  await expect(verificationTarget(from, 'export')).rejects.toThrow();
  await expect(verificationTarget(offer, 'export')).rejects.toThrow();
  await entry({
    ...member,
    data: {
      ...member.data,
      user: { ...member.data.user, id: 'cbb0125a-1cf7-4e3a-a21a-330fe101ec69' },
    },
  });
  await expect(
    command('v2_delete_account', {
      from,
      relation: 'delete-account',
      body: { confirm: true, confirmation: 'a'.repeat(64) },
    }),
  ).rejects.toThrow();
  expect(mock).toHaveBeenCalledTimes(3);
});

const guest = {
  data: { user: null, csrf: 'guest' },
  _links: { wheel: member._links.wheel, 'current-wheel': member._links['current-wheel'] },
  _actions: {},
};

function registration(csrf: string) {
  return {
    data: { user: null, csrf },
    _links: { ...guest._links, terms: member._links.terms },
    _actions: { 'sign-out': member._actions['sign-out'] },
  };
}

test.each(['agree', 'cancel'])(
  'never sends a pending %s with a replacement session',
  async (action) => {
    const session = await entry(registration('first'));
    const document = {
      kind: 'terms',
      locale: 'en',
      version: '1.0.0',
      digest: 'a'.repeat(64),
    };
    mock.mockResolvedValueOnce(
      respond({
        data: {
          state: 'registration',
          version: document.version,
          receipt: null,
          documents: [{ ...document, language: 'en', path: '/terms?lang=en&version=1.0.0' }],
        },
        _links: { self: member._links.terms },
        _actions: { 'accept-terms': post('account/terms/', 'accept-terms') },
      }),
    );
    const review = await navigate<object>('v2_terms', { relation: 'terms', from: session });
    const decide = () =>
      action === 'cancel'
        ? command('v2_delete_session', { relation: 'sign-out', from: session })
        : navigate('v2_accept_terms', {
            relation: 'accept-terms',
            from: review,
            body: { ...document, accepted: true },
          });
    const second = Promise.withResolvers<Response>();
    mock.mockReturnValueOnce(second.promise);
    const refresh = navigate<object>('v2_session');
    const queued = decide();
    second.resolve(respond(registration('second')));
    const replacement = await refresh;
    await expect(queued).rejects.toThrow('Account changed');
    await expect(decide()).rejects.toThrow('Refresh this view');
    expect((await observation(replacement)).csrf).toBe('second');
    expect(mock.mock.calls.map(([, options]) => options?.method)).toEqual(['GET', 'GET', 'GET']);
  },
);

test('only a pending guest always needs a new review, even with an unchanged CSRF value', async () => {
  const ordinary = await entry(guest);
  await entry(guest);
  await expect(observation(ordinary)).resolves.toBeDefined();
  const first = await entry(registration('guest'));
  await expect(observation(ordinary)).rejects.toThrow();
  const second = await entry(registration('guest'));
  await expect(observation(first)).rejects.toThrow();
  await entry(guest);
  await expect(observation(second)).rejects.toThrow();
  const signedIn = await entry();
  await entry({ ...member, data: { ...member.data, csrf: 'fresh' } });
  expect((await observation(signedIn)).csrf).toBe('fresh');
});

test('a late cancellation response cannot clear the next pending registration', async () => {
  const first = await entry(registration('first'));
  const response = Promise.withResolvers<Response>();
  mock.mockReturnValueOnce(response.promise);
  const cancel = command('v2_delete_session', { relation: 'sign-out', from: first });
  await Promise.resolve();
  expect(mock).toHaveBeenLastCalledWith(
    base + 'session/',
    expect.objectContaining({
      method: 'DELETE',
      headers: expect.objectContaining({ 'X-CSRFToken': 'first' }),
    }),
  );
  const replacement = await entry(registration('second'));
  response.resolve(new Response(null, { status: 204 }));
  await expect(cancel).rejects.toThrow('Account changed');
  expect((await observation(replacement)).csrf).toBe('second');
});
