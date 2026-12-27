import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { manageGrant } from '@/features/sharing/services/grants';
import {
  discovery,
  parentDetail,
  grant,
  hidden,
  shared,
  staleGrant,
  target,
  detail,
  media,
} from '@/features/sharing/fixtures/grants';
import { navigate, resetDiscovery } from '@/shared/http';

const firstTag = '"private"';
const nextTag = '"shared"';
const request = vi.fn();

beforeEach(async () => {
  vi.stubGlobal('fetch', request.mockReset().mockResolvedValueOnce(discovery()));
  await navigate('v2_session');
  request.mockClear();
});

afterEach(() => {
  resetDiscovery();
  vi.unstubAllGlobals();
});

async function read(data, etag) {
  const manage = manageGrant(7);
  request.mockResolvedValueOnce(parentDetail()).mockResolvedValueOnce(grant(data, etag));
  expect(await manage('read')).toEqual({ ...data, etag });
  return manage;
}

test('every grant write requires the current strong proof, including first issue', async () => {
  const manage = manageGrant(7);
  await expect(manage('issue')).rejects.toThrow();
  await expect(manage('consent', 'W/"weak"', true)).rejects.toThrow();
  await expect(manage('revoke', '*')).rejects.toThrow();
  expect(request).not.toHaveBeenCalled();
});

test('a missing or malformed response tag cannot authorize a subsequent change', async () => {
  for (const tag of [
    undefined,
    'W/"weak"',
    '*',
    'ae29d35d-34d4-40a5-98cd-81914da5eea1',
    '"one", "two"',
  ]) {
    const initial = manageGrant(7);
    request.mockResolvedValueOnce(parentDetail()).mockResolvedValueOnce(grant(hidden, tag));
    await expect(initial('read')).rejects.toThrow(/ETag|proof/);
    await expect(initial('issue', firstTag)).rejects.toThrow('Refresh');

    for (const [decision, before, after] of [
      [['issue', firstTag], hidden, shared],
      [['consent', firstTag, false], shared, shared],
      [['revoke', firstTag], shared, hidden],
    ]) {
      const manage = await read(before, firstTag);
      request.mockResolvedValueOnce(grant(after, tag));
      await expect(manage(...decision)).rejects.toThrow(/ETag|proof/);
      await expect(manage(...decision)).rejects.toThrow('Refresh');
    }
  }
});

test('grant reads and issue use the selected tasting and its current strong validator', async () => {
  const manage = await read(hidden, firstTag);
  request.mockResolvedValueOnce(grant(shared, nextTag));
  const issued = await manage('issue', firstTag);
  expect(issued).toEqual({ ...shared, etag: nextTag });
  await expect(manage('issue', issued.etag)).rejects.toThrow('Unexpected sharing decision');
  expect(
    request.mock.calls.map(([url, options]) => {
      const headers = new Headers(options.headers);
      expect(headers.get('accept')).toBe(media);
      expect(headers.has('X-Share-Revision')).toBe(false);
      return [url, options.method, options.body, headers.get('If-Match')];
    }),
  ).toEqual([
    [detail, 'GET', undefined, null],
    [target, 'GET', undefined, null],
    [target, 'PATCH', '{"enabled":true}', firstTag],
  ]);
});

test('consent requires a real boolean and both updates and revocation require a current proof', async () => {
  for (const args of [
    ['consent', undefined, true],
    ['consent', firstTag, 'false'],
    ['consent', firstTag],
    ['revoke'],
  ]) {
    const manage = await read(shared, firstTag);
    request.mockClear();
    await expect(manage(...args)).rejects.toThrow();
    expect(request).not.toHaveBeenCalled();
  }

  const manage = await read({ ...shared, include_notes: true }, firstTag);
  request
    .mockClear()
    .mockResolvedValueOnce(grant(shared, nextTag))
    .mockResolvedValueOnce(grant(hidden, '"revoked"'));
  const updated = await manage('consent', firstTag, false);
  expect(updated).toEqual({ ...shared, etag: nextTag });
  expect(await manage('revoke', updated.etag)).toEqual({ ...hidden, etag: '"revoked"' });
  expect(
    request.mock.calls.map(([, options]) => [
      options.method,
      options.body,
      options.headers['If-Match'],
    ]),
  ).toEqual([
    ['PATCH', '{"include_notes":false}', firstTag],
    ['PATCH', '{"enabled":false}', nextTag],
  ]);
});

test('stale grants preserve conflict status and allow a fresh read without a retry', async () => {
  const manage = await read(shared, firstTag);
  request
    .mockClear()
    .mockResolvedValueOnce(staleGrant())
    .mockResolvedValueOnce(parentDetail())
    .mockResolvedValueOnce(grant(shared, nextTag));
  await expect(manage('consent', firstTag, true)).rejects.toMatchObject({
    status: 412,
    message: 'Refresh the current version',
  });
  await expect(manage('consent', firstTag, true)).rejects.toThrow('Refresh');
  expect(await manage('read')).toEqual({ ...shared, etag: nextTag });
  expect(request.mock.calls.map(([, options]) => options.method)).toEqual(['PATCH', 'GET', 'GET']);
});
