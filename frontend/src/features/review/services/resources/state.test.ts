import { afterEach, beforeEach, expect, expectTypeOf, test, vi } from 'vitest';

import { readState, setState } from '@/features/review/services/resources/state';
import type { StateBody, StateResponse, SetStateResponse } from '@/features/review/types/resources';
import { sendRequest, type ResponseObserver } from '@/shared/http';
import {
  ContractError,
  observeContracts,
  type ContractEvent,
} from '@/shared/http/validation/dispatch';

const request = vi.fn<typeof fetch>();
const events: ContractEvent[] = [];
const path = '/api/v2/tastings/8/state/';
const proof = '"active"';
const target = { state: 'trashed' } satisfies StateBody;

beforeEach(() => {
  events.length = 0;
  vi.stubGlobal('fetch', request.mockReset());
  return observeContracts((event) => events.push(event));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

test('the state target carries its own tag and returns JSON for both trash and restore', async () => {
  expectTypeOf(readState).returns.toEqualTypeOf<Promise<StateResponse>>();
  expectTypeOf(setState).returns.toEqualTypeOf<Promise<SetStateResponse>>();
  expectTypeOf(setState).parameter(1).toEqualTypeOf<StateBody>();
  expectTypeOf<{ state: 'deleted' }>().not.toMatchTypeOf<StateBody>();
  const observe = vi.fn<ResponseObserver>();
  const active = { state: 'active' } satisfies StateBody;
  const moved = '"trashed"';
  const restored = '"restored"';
  request
    .mockResolvedValueOnce(Response.json(active, { headers: { ETag: proof } }))
    .mockResolvedValueOnce(Response.json(target, { headers: { ETag: moved } }))
    .mockResolvedValueOnce(Response.json(active, { headers: { ETag: restored } }));
  expect(await readState(8, observe)).toEqual(active);
  expect(await setState(8, target, proof, observe)).toEqual(target);
  expect(await setState(8, active, moved, observe)).toEqual(active);
  expect(
    request.mock.calls.map(([url, opts]) => [
      url,
      opts?.method,
      opts?.body,
      new Headers(opts?.headers).get('if-match'),
    ]),
  ).toEqual([
    [path, 'GET', undefined, null],
    [path, 'PATCH', JSON.stringify(target), proof],
    [path, 'PATCH', JSON.stringify(active), moved],
  ]);
  expect(observe.mock.calls.map(([r]) => [r.status, r.headers.get('etag')])).toEqual([
    [200, proof],
    [200, moved],
    [200, restored],
  ]);
  expect(events).toEqual(
    ['GET', 'PATCH', 'PATCH'].map((method) => ({
      method,
      path: '/api/v2/tastings/{id}/state/',
      media: 'application/json',
      status: 200,
      outcome: 'valid',
    })),
  );
});

test('state rejects invalid controls without dispatch and detects an unexpected applied state', async () => {
  for (const body of [{ state: 'deleted' }, { ...target, notes: 'private' }, {}]) {
    await expect(Reflect.apply(setState, null, [8, body, proof])).rejects.toThrow();
  }

  await expect(setState(8, target, 'W/"weak"')).rejects.toThrow('ETag');
  await expect(setState(-8, target, proof)).rejects.toThrow('tasting ID');
  expect(request).not.toHaveBeenCalled();
  request.mockResolvedValueOnce(Response.json({ state: 'active' }, { headers: { ETag: proof } }));
  await expect(setState(8, target, proof)).rejects.toThrow('Unexpected tasting state');
  request.mockResolvedValueOnce(Response.json(target, { headers: { ETag: 'W/"weak"' } }));
  await expect(setState(8, target, proof)).rejects.toThrow('ETag');
});

test('a detail proof sent to state fails with 412 and never silently reauthorizes', async () => {
  const problem = {
    type: 'urn:tea-taster:problem:precondition-failed',
    status: 412,
    title: 'Precondition failed',
    detail: 'Refresh the current version',
  };
  request.mockResolvedValueOnce(
    Response.json(problem, {
      status: 412,
      headers: { 'Content-Type': 'application/problem+json' },
    }),
  );
  const observe = vi.fn<ResponseObserver>();
  await expect(setState(8, target, '"detail"', observe)).rejects.toMatchObject({
    status: 412,
    problem,
  });
  expect(observe.mock.calls[0][0].status).toBe(412);
  expect(request.mock.calls).toEqual([
    [
      path,
      expect.objectContaining({
        method: 'PATCH',
        headers: expect.objectContaining({ 'If-Match': '"detail"' }),
      }),
    ],
  ]);
});

test('the v1 empty response and invalid or missing state JSON fail even on discard', async () => {
  for (const response of [
    new Response(null, { status: 204 }),
    Response.json({ state: 'deleted' }),
    new Response(null, { headers: { 'Content-Type': 'application/json' } }),
    Response.json(target, { headers: { 'Content-Type': 'text/plain' } }),
  ]) {
    request.mockResolvedValueOnce(response);
    await expect(
      sendRequest('tastings/8/state/', target, 'PATCH', { version: 'v2', ifMatch: proof }),
    ).rejects.toBeInstanceOf(ContractError);
  }

  expect(events.map((event) => event.outcome)).toEqual([
    'unmatched',
    'invalid',
    'invalid',
    'invalid',
  ]);
});
