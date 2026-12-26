import { afterEach, beforeEach, expect, expectTypeOf, test, vi } from 'vitest';

import { readPublicTasting } from '@/features/sharing/services/resources/publicTasting';
import type { PublicResponse } from '@/features/sharing/types/resources';
import type { ResponseObserver } from '@/shared/http';
import {
  ContractError,
  observeContracts,
  type ContractEvent,
} from '@/shared/http/validation/dispatch';

const leaf = 'ae29d35d-34d4-40a5-98cd-81914da5eea1';
const review: PublicResponse = {
  started_at: '2026-01-03T02:00:00Z',
  tracking: false,
  tea: { name: 'Spring', type_name: 'Green' },
  wheel: {
    revision: 2,
    root: {
      color: 'white',
      children: [{ kind: 'leaf', id: leaf, en: 'Rose', ua: 'Троянда', color: '' }],
    },
  },
  groups: [{ picks: [leaf], intensities: { [leaf]: 3 } }],
};
const request = vi.fn<typeof fetch>();
const events: ContractEvent[] = [];

beforeEach(() => {
  events.length = 0;
  vi.stubGlobal('fetch', request.mockReset());
  return observeContracts((event) => events.push(event));
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

test('the public read encodes one token segment and returns only the public representation', async () => {
  expectTypeOf(readPublicTasting).returns.toEqualTypeOf<Promise<PublicResponse>>();
  expectTypeOf<PublicResponse>().not.toHaveProperty('id');
  const observe = vi.fn<ResponseObserver>();

  for (const result of [review, { ...review, notes: 'Shared' }]) {
    request.mockResolvedValueOnce(Response.json(result));
    expect(await readPublicTasting('one/part?#', observe)).toEqual(result);
    expect(request.mock.lastCall).toEqual([
      '/api/v2/public/tastings/one%2Fpart%3F%23/',
      expect.objectContaining({ method: 'GET', body: undefined }),
    ]);
    expect(events.at(-1)).toEqual({
      path: '/api/v2/public/tastings/{token}/',
      status: 200,
      method: 'GET',
      media: 'application/json',
      outcome: 'valid',
    });
    expect(observe.mock.lastCall?.[0].status).toBe(200);
  }

  await expect(readPublicTasting('')).rejects.toThrow();
  await expect(readPublicTasting('..')).rejects.toThrow();
  expect(request).toHaveBeenCalledTimes(2);
});

test('an unavailable public result preserves its 404 and never exposes the token in diagnostics', async () => {
  const problem = {
    type: 'urn:tea-taster:problem:not-found',
    title: 'Not Found',
    status: 404,
    detail: 'Unavailable',
  };
  request.mockResolvedValueOnce(
    Response.json(problem, {
      status: 404,
      headers: { 'Content-Type': 'application/problem+json' },
    }),
  );
  await expect(readPublicTasting('SECRET')).rejects.toMatchObject({ status: 404, problem });
  expect(events).toMatchObject([
    { status: 404, media: 'application/problem+json', outcome: 'valid' },
  ]);
  expect(JSON.stringify(events)).not.toContain('SECRET');
});

test('generated validation rejects a private result on the public URL', async () => {
  request.mockResolvedValueOnce(Response.json({ ...review, id: 8 }));
  await expect(readPublicTasting('sample')).rejects.toBeInstanceOf(ContractError);
});

test('private identifiers and management data stay out of public reads even with schema checks off', async () => {
  vi.stubEnv('NEXT_PUBLIC_API_VALIDATION', 'off');
  vi.resetModules();
  const client = await import('@/features/sharing/services/resources/publicTasting');

  for (const leaked of [
    { id: 8 },
    { owner: 'private' },
    { token: 'SECRET' },
    { sharing: { enabled: true } },
    { tea: { ...review.tea, id: 2 } },
    { wheel: { ...review.wheel, id: 3 } },
    { groups: [{ ...review.groups[0], id: 4 }] },
  ]) {
    request.mockResolvedValueOnce(Response.json({ ...review, ...leaked }));
    await expect(client.readPublicTasting('sample')).rejects.toThrow('Unexpected private data');
  }

  const unexpected = { picks: [leaf], intensities: { private: 3 } };
  request.mockResolvedValueOnce(Response.json({ ...review, groups: [unexpected] }));
  await expect(client.readPublicTasting('sample')).rejects.toThrow('Unselected intensity');
  request.mockResolvedValueOnce(Response.json(review));
  expect(await client.readPublicTasting('sample')).toEqual(review);
});
