import { afterEach, beforeEach, expect, expectTypeOf, test, vi } from 'vitest';

import { readSharing, updateSharing } from '@/features/sharing/services/resources/grants';
import type {
  SharingChange,
  SharingResponse,
  UpdateSharingResponse,
} from '@/features/sharing/types/resources';
import type { ResponseObserver } from '@/shared/http';
import {
  ContractError,
  observeContracts,
  type ContractEvent,
} from '@/shared/http/validation/dispatch';

const privateState: SharingResponse = { enabled: false, include_notes: false, path: null };
const issued: SharingResponse = { enabled: true, include_notes: false, path: '/share/sample' };
const visible = { ...issued, include_notes: true };
const request = vi.fn<typeof fetch>();
const events: ContractEvent[] = [];
const path = '/api/v2/tastings/8/sharing/';
const proof = '"private"';

beforeEach(() => {
  events.length = 0;
  vi.stubGlobal('fetch', request.mockReset());
  return observeContracts((event) => events.push(event));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

test('each sharing change sends one decision with the last observed proof and returns fresh JSON', async () => {
  expectTypeOf(readSharing).returns.toEqualTypeOf<Promise<SharingResponse>>();
  expectTypeOf(updateSharing).returns.toEqualTypeOf<Promise<UpdateSharingResponse>>();
  expectTypeOf(updateSharing).parameter(1).toEqualTypeOf<SharingChange>();
  expectTypeOf<{ enabled: true; include_notes: true }>().not.toMatchTypeOf<SharingChange>();
  expectTypeOf<{ include_notes: 'false' }>().not.toMatchTypeOf<SharingChange>();
  const observe = vi.fn<ResponseObserver>();
  const decisions: [SharingChange, SharingResponse, string][] = [
    [{ enabled: true }, issued, '"issued"'],
    [{ include_notes: true }, visible, '"visible"'],
    [{ enabled: true }, visible, '"visible"'],
    [{ include_notes: false }, issued, '"hidden"'],
    [{ enabled: false }, privateState, '"withdrawn"'],
  ];
  request.mockResolvedValueOnce(Response.json(privateState, { headers: { ETag: proof } }));
  expect(await readSharing(8, observe)).toEqual(privateState);
  expect(request.mock.calls[0]).toEqual([
    path,
    expect.objectContaining({ method: 'GET', body: undefined }),
  ]);

  for (const [body, result, tag] of decisions) {
    request.mockResolvedValueOnce(Response.json(result, { headers: { ETag: tag } }));
    const current = observe.mock.lastCall?.[0].headers.get('etag');

    if (!current) throw Error('Missing reviewed grant tag');

    expect(await updateSharing(8, body, current, observe)).toEqual(result);
    expect(request.mock.lastCall).toEqual([
      path,
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify(body),
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
          'If-Match': current,
        }),
      }),
    ]);
    expect(request.mock.lastCall?.[1]?.headers).not.toHaveProperty('X-Share-Revision');
    expect(observe.mock.lastCall?.[0].headers.get('ETag')).toBe(tag);
  }

  expect(events).toEqual(
    ['GET', ...decisions.map(() => 'PATCH')].map((method) => ({
      method,
      path: '/api/v2/tastings/{id}/sharing/',
      status: 200,
      media: 'application/json',
      outcome: 'valid',
    })),
  );
});

test('invalid input, legacy proof and ambiguous decisions never reach the network', async () => {
  for (const change of [
    {},
    { enabled: true, include_notes: false },
    { enabled: false, include_notes: undefined },
    { enabled: 'true' },
    { include_notes: 'false' },
    { include_notes: null },
    { include_notes: 1 },
    { enabled: true, revision: 'v1' },
  ]) {
    await expect(Reflect.apply(updateSharing, null, [8, change, proof])).rejects.toThrow();
  }

  for (const tag of [undefined, 'revision', '*', 'W/"weak"', '"a","b"']) {
    await expect(Reflect.apply(updateSharing, null, [8, { enabled: false }, tag])).rejects.toThrow(
      'ETag',
    );
  }

  await expect(readSharing(Number.MAX_SAFE_INTEGER + 1)).rejects.toThrow();
  await expect(updateSharing(0, { enabled: true }, proof)).rejects.toThrow();
  expect(request).not.toHaveBeenCalled();
});

test('invalid grant combinations, unsafe paths and unapplied decisions fail after schema validation', async () => {
  const headers = { ETag: proof };

  for (const invalid of [
    { ...privateState, include_notes: true },
    { ...privateState, path: issued.path },
    { ...issued, path: null },
    { ...issued, path: 'https://other.invalid/share/token' },
    { ...issued, path: '/share/../owner' },
  ]) {
    request.mockResolvedValueOnce(Response.json(invalid, { headers }));
    await expect(readSharing(8)).rejects.toThrow('sharing state');
  }

  request.mockResolvedValueOnce(Response.json(issued, { headers }));
  await expect(updateSharing(8, { enabled: false }, proof)).rejects.toThrow('sharing state');
  request.mockResolvedValueOnce(Response.json(issued, { headers }));
  await expect(updateSharing(8, { include_notes: true }, proof)).rejects.toThrow('note consent');
  request.mockResolvedValueOnce(Response.json(privateState));
  await expect(readSharing(8)).rejects.toThrow('ETag');
  expect(events.every((event) => event.outcome === 'valid')).toBe(true);
});

test('withdrawal rejects a v1 empty response or incomplete state even if the caller ignores the body', async () => {
  for (const response of [
    new Response(null, { status: 204 }),
    Response.json({ enabled: false, path: null }, { headers: { ETag: proof } }),
  ]) {
    request.mockResolvedValueOnce(response);
    await expect(updateSharing(8, { enabled: false }, proof)).rejects.toBeInstanceOf(ContractError);
  }

  expect(events.map((event) => event.outcome)).toEqual(['unmatched', 'invalid']);
});

test('a consent conflict or stale grant preserves the problem without a silent retry', async () => {
  for (const status of [409, 412]) {
    const problem = {
      type: 'urn:tea-taster:problem:conflict',
      title: 'Conflict',
      detail: 'Refresh sharing state',
      status,
    };
    request.mockResolvedValueOnce(
      Response.json(problem, {
        status,
        headers: { 'Content-Type': 'application/problem+json' },
      }),
    );
    await expect(updateSharing(8, { include_notes: true }, proof)).rejects.toMatchObject({
      status,
      problem,
    });
    expect(events.at(-1)).toMatchObject({
      status,
      method: 'PATCH',
      media: 'application/problem+json',
      outcome: 'valid',
    });
  }

  expect(request).toHaveBeenCalledTimes(2);
});
