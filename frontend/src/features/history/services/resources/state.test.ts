import { afterEach, beforeEach, expect, expectTypeOf, test, vi } from 'vitest';

import { readStateV2, restoreTastingV2 } from '@/features/history/services/resources/state';
import type { RestoreBodyV2, RestoreResponseV2 } from '@/features/history/types/resources';
import type { ResponseObserver } from '@/shared/http';
import { ContractError } from '@/shared/http/validation/dispatch';

const request = vi.fn<typeof fetch>();
const path = '/api/v2/tastings/9/state/';
const trashedTag = '"trash"';
const activeTag = '"active"';

beforeEach(() => {
  vi.stubGlobal('fetch', request.mockReset());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

test('v2 reads and restores the selected state with its own validators', async () => {
  expectTypeOf(restoreTastingV2).returns.toEqualTypeOf<Promise<RestoreResponseV2>>();
  expectTypeOf<{}>().not.toExtend<RestoreBodyV2>();
  expectTypeOf<[number]>().not.toExtend<Parameters<typeof restoreTastingV2>>();
  expectTypeOf<[string]>().not.toExtend<Parameters<typeof readStateV2>>();
  const onResponse = vi.fn<ResponseObserver>();
  request
    .mockResolvedValueOnce(Response.json({ state: 'trashed' }, { headers: { ETag: trashedTag } }))
    .mockResolvedValueOnce(Response.json({ state: 'active' }, { headers: { ETag: activeTag } }));
  await expect(readStateV2(9, onResponse)).resolves.toEqual({ state: 'trashed' });
  await expect(restoreTastingV2(9, trashedTag, onResponse)).resolves.toEqual({ state: 'active' });
  expect(request).toHaveBeenNthCalledWith(
    1,
    path,
    expect.objectContaining({ method: 'GET', body: undefined }),
  );
  expect(request).toHaveBeenNthCalledWith(
    2,
    path,
    expect.objectContaining({
      method: 'PATCH',
      body: JSON.stringify({ state: 'active' }),
      headers: expect.objectContaining({
        'Content-Type': 'application/json',
        'If-Match': trashedTag,
      }),
    }),
  );
  expect(
    onResponse.mock.calls.map(([{ status, headers }]) => [
      status,
      headers.get('Content-Type'),
      headers.get('ETag'),
    ]),
  ).toEqual([
    [200, 'application/json', trashedTag],
    [200, 'application/json', activeTag],
  ]);
});

test('invalid IDs and weak or absent conditions never reach the network', async () => {
  for (const id of [-1, 0, 0.1, Number.MAX_SAFE_INTEGER + 1]) {
    await expect(readStateV2(id)).rejects.toThrow();
    await expect(restoreTastingV2(id, trashedTag)).rejects.toThrow();
  }

  for (const tag of ['*', '', 'W/"weak"', '"one","two"']) {
    await expect(restoreTastingV2(9, tag)).rejects.toThrow();
  }

  expect(request).not.toHaveBeenCalled();
});

test('a discarded restore still requires the 200 body, strong tag and intended state', async () => {
  const headers = { ETag: activeTag };
  request.mockResolvedValueOnce(new Response(null, { status: 204 }));
  await expect(restoreTastingV2(9, trashedTag)).rejects.toBeInstanceOf(ContractError);
  request.mockResolvedValueOnce(Response.json({}, { headers }));
  await expect(restoreTastingV2(9, trashedTag)).rejects.toBeInstanceOf(ContractError);
  request.mockResolvedValueOnce(Response.json({ state: 'trashed' }, { headers }));
  await expect(restoreTastingV2(9, trashedTag)).rejects.toThrow('restore');

  for (const response of [
    Response.json({ state: 'active' }),
    Response.json({ state: 'active' }, { headers: { ETag: 'W/"weak"' } }),
  ]) {
    request.mockResolvedValueOnce(response);
    await expect(restoreTastingV2(9, trashedTag)).rejects.toThrow('ETag');
  }
});

test('a stale condition never causes a new read or automatic resubmission', async () => {
  const problem = {
    type: 'urn:tea-taster:problem:precondition-failed',
    title: 'Precondition Failed',
    status: 412,
    detail: 'The resource changed.',
  };
  const headers = { 'Content-Type': 'application/problem+json' };
  request.mockResolvedValueOnce(Response.json(problem, { status: 412, headers }));
  await expect(restoreTastingV2(9, trashedTag)).rejects.toMatchObject({ status: 412 });
  expect(request).toHaveBeenCalledOnce();
});
