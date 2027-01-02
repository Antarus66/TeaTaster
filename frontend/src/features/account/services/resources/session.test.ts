import { afterEach, beforeEach, expect, expectTypeOf, test, vi } from 'vitest';

import { endSessionV2, readSessionV2 } from '@/features/account/services/resources/session';
import type { SessionResponseV2 } from '@/features/account/types/resources';
import type { ResponseObserver } from '@/shared/http';
import { ContractError, observeContracts } from '@/shared/http/validation/dispatch';

const request = vi.fn<typeof fetch>();
const account = {
  id: '1063c1a8-a2b7-4ee2-8c94-71fadb8e3441',
  name: 'Owner',
  image: null,
  membership: { key: 'free', name: 'Free', benefits: [], ends_at: null, fallback: null },
  premium_styles: false,
};

beforeEach(() => {
  vi.stubGlobal('fetch', request.mockReset());
});

afterEach(() => {
  document.cookie = 'csrftoken=; max-age=0';
  vi.unstubAllGlobals();
});

test('the v2 session distinguishes guests, members and administrators', async () => {
  expectTypeOf<{ csrf: string }>().not.toExtend<SessionResponseV2>();
  expectTypeOf(readSessionV2).returns.toEqualTypeOf<Promise<SessionResponseV2>>();
  const onResponse = vi.fn<ResponseObserver>();

  for (const user of [null, { ...account, role: 'member' }, { ...account, role: 'admin' }]) {
    const session = { csrf: 'sample', user };
    request.mockResolvedValueOnce(Response.json(session));
    await expect(readSessionV2(onResponse)).resolves.toEqual(session);
    expect(request).toHaveBeenLastCalledWith(
      '/api/v2/session/',
      expect.objectContaining({ method: 'GET', body: undefined }),
    );
  }

  expect(
    onResponse.mock.calls.map(([{ status, headers }]) => [status, headers.get('Content-Type')]),
  ).toEqual(Array(3).fill([200, 'application/json']));
});

test('a guest still requires an explicit user and usable CSRF bootstrap', async () => {
  for (const body of [
    { csrf: 'sample' },
    { user: null },
    { csrf: 'sample', user: { ...account, role: 'root' } },
  ]) {
    request.mockResolvedValueOnce(Response.json(body));
    await expect(readSessionV2()).rejects.toBeInstanceOf(ContractError);
  }

  request.mockResolvedValueOnce(Response.json({ user: null, csrf: '' }));
  await expect(readSessionV2()).rejects.toThrow();
});

test('logout is a bodyless DELETE using the current cookie and an empty response', async () => {
  expectTypeOf(endSessionV2).returns.toEqualTypeOf<Promise<void>>();
  const onResponse = vi.fn<ResponseObserver>();
  document.cookie = 'csrftoken=sample';
  const empty = new Response(null, { status: 204 });
  const read = vi.spyOn(empty, 'text');
  request.mockResolvedValueOnce(empty);
  const event = vi.fn();
  const unsubscribe = observeContracts(event);

  try {
    await expect(endSessionV2(onResponse)).resolves.toBeUndefined();
  } finally {
    unsubscribe();
  }

  expect(request).toHaveBeenCalledWith(
    '/api/v2/session/',
    expect.objectContaining({
      method: 'DELETE',
      body: undefined,
      headers: expect.objectContaining({ 'X-CSRFToken': 'sample' }),
    }),
  );
  expect(read).not.toHaveBeenCalled();
  expect(event).toHaveBeenCalledExactlyOnceWith({
    method: 'DELETE',
    path: '/api/v2/session/',
    status: 204,
    media: null,
    outcome: 'empty',
  });
  expect(onResponse).toHaveBeenCalledExactlyOnceWith({ status: 204, headers: empty.headers });
  request.mockResolvedValueOnce(Response.json({}));
  await expect(endSessionV2()).rejects.toBeInstanceOf(ContractError);
});

test('logout reports a CSRF problem without silently retrying', async () => {
  const problem = {
    type: 'urn:tea-taster:problem:forbidden',
    title: 'Forbidden',
    status: 403,
    detail: 'Access denied.',
  };
  const headers = { 'Content-Type': 'application/problem+json' };
  request.mockResolvedValueOnce(Response.json(problem, { status: 403, headers }));
  await expect(endSessionV2()).rejects.toMatchObject({ status: 403, problem });
  expect(request).toHaveBeenCalledOnce();
});
