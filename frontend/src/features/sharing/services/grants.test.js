import { afterEach, expect, test, vi } from 'vitest';

import { manageGrant } from '@/features/sharing/services/grants';

const initial = 'ae29d35d-34d4-40a5-98cd-81914da5eea1';
const next = '09dc8081-9963-4f20-9c93-2be2ffd17d36';
const grant = { revision: initial, path: null, include_notes: false };
const shared = { ...grant, path: '/share/sample', revision: next };
const firstTag = '"private-v1"';
const nextTag = '"shared-v1"';
const response = (data, etag) => Response.json(data, { headers: { ETag: etag } });

afterEach(() => {
  vi.unstubAllGlobals();
});

test('every grant write requires the current strong proof, including first issue', async () => {
  const request = vi.fn(async () => Response.json(shared));
  vi.stubGlobal('fetch', request);
  const manage = manageGrant(8);
  expect(() => manage('POST')).toThrow();
  expect(() => manage('PATCH', 'W/"weak"', true)).toThrow();
  expect(() => manage('DELETE', '*')).toThrow();
  expect(request).not.toHaveBeenCalled();
});

test('a missing or malformed response tag cannot authorize a subsequent change', async () => {
  const request = vi.fn();
  vi.stubGlobal('fetch', request);
  const manage = manageGrant(8);

  for (const tag of [undefined, 'W/"weak"', '*', initial, '"one", "two"']) {
    for (const args of [
      ['GET'],
      ['POST', firstTag],
      ['PATCH', firstTag, false],
      ['DELETE', firstTag],
    ]) {
      request.mockResolvedValueOnce(Response.json(grant, { headers: tag ? { ETag: tag } : {} }));
      await expect(manage(...args)).rejects.toThrow('Expected one strong ETag');
    }
  }
});

test('grant reads and issue use the selected tasting, with optional issue revision', async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(response(grant, firstTag))
    .mockResolvedValueOnce(response(shared, nextTag))
    .mockResolvedValueOnce(response(shared, nextTag));
  vi.stubGlobal('fetch', request);
  const manage = manageGrant(8);
  const opened = await manage('GET');
  expect(opened).toEqual({ ...grant, etag: firstTag });
  const issued = await manage('POST', opened.etag);
  expect(issued).toEqual({ ...shared, etag: nextTag });
  expect(await manage('POST', issued.etag)).toEqual(issued);
  const path = '/api/v1/tastings/8/share/';
  expect(
    request.mock.calls.map(([url, options]) => [
      url,
      options.method,
      options.body,
      options.headers['If-Match'],
      options.headers['X-Share-Revision'],
    ]),
  ).toEqual([
    [path, 'GET', undefined, undefined, undefined],
    [path, 'POST', undefined, firstTag, undefined],
    [path, 'POST', undefined, nextTag, undefined],
  ]);
});

test('consent requires a real boolean and both updates and revocation require a revision', async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(response(shared, nextTag))
    .mockResolvedValueOnce(response(grant, firstTag));
  vi.stubGlobal('fetch', request);
  const manage = manageGrant(8);
  expect(() => manage('PATCH', undefined, true)).toThrow();
  expect(() => manage('PATCH', firstTag, 'false')).toThrow();
  expect(() => manage('PATCH', firstTag)).toThrow();
  expect(() => manage('DELETE')).toThrow();
  expect(request).not.toHaveBeenCalled();
  const updated = await manage('PATCH', firstTag, false);
  expect(updated).toEqual({ ...shared, etag: nextTag });
  expect(await manage('DELETE', updated.etag)).toEqual({ ...grant, etag: firstTag });
  expect(
    request.mock.calls.map(([, options]) => [
      options.method,
      options.body,
      options.headers['If-Match'],
    ]),
  ).toEqual([
    ['PATCH', '{"include_notes":false}', firstTag],
    ['DELETE', undefined, nextTag],
  ]);
});

test('stale grants preserve conflict status and allow a fresh read without a retry', async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ detail: 'Refresh sharing state' }, { status: 412 }))
    .mockResolvedValueOnce(response(shared, nextTag));
  vi.stubGlobal('fetch', request);
  const manage = manageGrant(8);
  await expect(manage('PATCH', firstTag, true)).rejects.toMatchObject({
    status: 412,
    message: 'Refresh sharing state',
  });
  expect(await manage('GET')).toEqual({ ...shared, etag: nextTag });
  expect(request.mock.calls.map(([, options]) => options.method)).toEqual(['PATCH', 'GET']);
});
