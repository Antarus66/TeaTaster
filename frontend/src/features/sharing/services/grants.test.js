import { afterEach, expect, test, vi } from 'vitest';

import { manageGrant } from '@/features/sharing/services/grants';

const initial = 'ae29d35d-34d4-40a5-98cd-81914da5eea1';
const next = '09dc8081-9963-4f20-9c93-2be2ffd17d36';
const grant = { revision: initial, path: null, include_notes: false };
const shared = { ...grant, path: '/share/sample', revision: next };

afterEach(() => {
  vi.unstubAllGlobals();
});

test('grant reads and issue use the selected tasting, with optional issue revision', async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json(grant))
    .mockResolvedValueOnce(Response.json(shared))
    .mockResolvedValueOnce(Response.json(shared));
  vi.stubGlobal('fetch', request);
  const manage = manageGrant(8);
  expect(await manage('GET')).toEqual(grant);
  expect(await manage('POST')).toEqual(shared);
  expect(await manage('POST', next)).toEqual(shared);
  const path = '/api/v1/tastings/8/share/';
  expect(
    request.mock.calls.map(([url, options]) => [
      url,
      options.method,
      options.body,
      options.headers['X-Share-Revision'],
    ]),
  ).toEqual([
    [path, 'GET', undefined, undefined],
    [path, 'POST', undefined, undefined],
    [path, 'POST', undefined, next],
  ]);
});

test('consent requires a real boolean and both updates and revocation require a revision', async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json(shared))
    .mockResolvedValueOnce(Response.json(grant));
  vi.stubGlobal('fetch', request);
  const manage = manageGrant(8);
  expect(() => manage('PATCH', undefined, true)).toThrow();
  expect(() => manage('PATCH', initial, 'false')).toThrow();
  expect(() => manage('PATCH', initial)).toThrow();
  expect(() => manage('DELETE')).toThrow();
  expect(request).not.toHaveBeenCalled();
  const updated = await manage('PATCH', initial, false);
  expect(updated).toEqual(shared);
  expect(await manage('DELETE', updated.revision)).toEqual(grant);
  expect(
    request.mock.calls.map(([, options]) => [
      options.method,
      options.body,
      options.headers['X-Share-Revision'],
    ]),
  ).toEqual([
    ['PATCH', '{"include_notes":false}', initial],
    ['DELETE', undefined, next],
  ]);
});

test('stale grants preserve conflict status and allow a fresh read without a retry', async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ detail: 'Refresh sharing state' }, { status: 409 }))
    .mockResolvedValueOnce(Response.json(shared));
  vi.stubGlobal('fetch', request);
  const manage = manageGrant(8);
  await expect(manage('PATCH', initial, true)).rejects.toMatchObject({
    status: 409,
    message: 'Refresh sharing state',
  });
  expect(await manage('GET')).toEqual(shared);
  expect(request.mock.calls.map(([, options]) => options.method)).toEqual(['PATCH', 'GET']);
});
