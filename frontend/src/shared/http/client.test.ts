import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { api, Failure, sendRequest, type ResponseMetadata } from '@/shared/http/client';
import { readList } from '@/shared/http/privateLists';
import {
  ContractError,
  observeContracts,
  type ContractEvent,
} from '@/shared/http/validation/dispatch';

const revision = '09dc8081-9963-4f20-9c93-2be2ffd17d36';
const grant = { path: '/share/example', include_notes: true, enabled: true };

function problem(status: number, code: string, detail: string) {
  return Response.json(
    { type: 'urn:tea-taster:problem:' + code, title: 'Request failed', status, detail },
    {
      status,
      headers: { 'Content-Type': 'application/problem+json' },
    },
  );
}
const receipt = { id: 8, draft_id: revision };
const tea = { id: 1, type: 2, type_name: 'Tea', name: 'Leaf', archived_at: null };
const events: ContractEvent[] = [];
const reply = vi.fn<typeof fetch>();

beforeEach(() => {
  events.length = 0;
  vi.stubGlobal('fetch', reply.mockReset());
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  return observeContracts((event) => events.push(event));
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.cookie = 'csrftoken=; max-age=0';
});

test('validated response metadata belongs only to its own request, even out of order', async () => {
  const slow = Promise.withResolvers<Response>();
  const grantMetadata = vi.fn<(response: ResponseMetadata) => void>();
  const receiptMetadata = vi.fn<(response: ResponseMetadata) => void>();
  reply
    .mockReturnValueOnce(slow.promise)
    .mockResolvedValueOnce(
      Response.json(receipt, { status: 201, headers: { Location: '/api/v2/tastings/8/' } }),
    );
  const pending = api('tastings/9/sharing/', undefined, 'GET', { onResponse: grantMetadata });
  await expect(api('tastings/', {}, 'POST', { onResponse: receiptMetadata })).resolves.toEqual(
    receipt,
  );
  expect(grantMetadata).not.toHaveBeenCalled();
  slow.resolve(Response.json(grant, { headers: { ETag: '"current"' } }));
  await expect(pending).resolves.toEqual(grant);
  expect(grantMetadata).toHaveBeenCalledOnce();
  expect(receiptMetadata).toHaveBeenCalledOnce();
  const [read] = grantMetadata.mock.calls[0];
  const [write] = receiptMetadata.mock.calls[0];
  expect([read.status, read.headers.get('etag')]).toEqual([200, '"current"']);
  expect([write.status, write.headers.get('location')]).toEqual([201, '/api/v2/tastings/8/']);
});

test('empty responses and errors expose metadata while malformed and aborted successes do not', async () => {
  const onResponse = vi.fn<(response: ResponseMetadata) => void>();
  const abort = new DOMException('Aborted', 'AbortError');
  reply
    .mockResolvedValueOnce(new Response(null, { status: 204 }))
    .mockResolvedValueOnce(problem(412, 'precondition-failed', 'Stale'))
    .mockResolvedValueOnce(Response.json({}))
    .mockRejectedValueOnce(abort);
  await sendRequest('session/', undefined, 'DELETE', { onResponse });
  await expect(
    api('tastings/8/sharing/', { enabled: false }, 'PATCH', { ifMatch: '"stale"', onResponse }),
  ).rejects.toMatchObject({ status: 412, message: 'Stale' });
  await expect(api('tastings/8/sharing/', undefined, 'GET', { onResponse })).rejects.toBeInstanceOf(
    ContractError,
  );
  await expect(api('tastings/8/sharing/', undefined, 'GET', { onResponse })).rejects.toBe(abort);
  expect(onResponse.mock.calls.map(([response]) => response.status)).toEqual([204, 412]);
  expect(reply.mock.calls[1][1]?.headers).toHaveProperty('If-Match', '"stale"');
});

test('only one specific strong condition can be sent', async () => {
  for (const ifMatch of ['', 'raw', '*', 'W/"weak"', '"multi", "value"', '"bad\nvalue"']) {
    await expect(
      api('tastings/8/sharing/', { enabled: true }, 'PATCH', { ifMatch }),
    ).rejects.toThrow();
  }

  await expect(
    Reflect.apply(api, null, [
      'tastings/8/sharing/',
      { enabled: true },
      'PATCH',
      { ifMatch: '"dual"', revision },
    ]),
  ).rejects.toThrow();
  expect(reply).not.toHaveBeenCalled();
});

test('CSRF, share revision, request body and response data survive the transport', async () => {
  document.cookie = 'csrftoken=sample';
  const response = Response.json(grant, {
    headers: { 'content-type': 'Application/JSON; charset=utf-8' },
  });
  const read = vi.spyOn(response, 'text');
  reply.mockResolvedValue(response);
  expect(
    await api('tastings/9/sharing/', { include_notes: true }, 'PATCH', { ifMatch: '"a"' }),
  ).toEqual(grant);
  expect(reply).toHaveBeenCalledWith('/api/v2/tastings/9/sharing/', {
    method: 'PATCH',
    mode: 'same-origin',
    credentials: 'same-origin',
    redirect: 'error',
    cache: 'no-store',
    body: '{"include_notes":true}',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': 'sample',
      'If-Match': '"a"',
    },
  });
  expect(read).toHaveBeenCalledTimes(1);
  expect(events).toMatchObject([
    {
      method: 'PATCH',
      path: '/api/v2/tastings/{id}/sharing/',
      outcome: 'valid',
      media: 'application/json',
    },
  ]);
});

test('204 has no data and errors preserve status and detail', async () => {
  const empty = new Response(null, { status: 204 });
  const read = vi.spyOn(empty, 'text');
  reply.mockResolvedValueOnce(empty);
  await expect(sendRequest('session/', undefined, 'DELETE')).resolves.toBeUndefined();
  expect(read).not.toHaveBeenCalled();

  for (const state of ['trashed', 'active']) {
    reply.mockResolvedValueOnce(Response.json({ state }));
    await sendRequest('tastings/3/state/', { state }, 'PATCH', { ifMatch: '"seen"' });
    expect(events.at(-1)).toMatchObject({ outcome: 'valid', method: 'PATCH', status: 200 });
  }

  const path = 'trash/purges/';
  const body = { ids: [3], entry_versions: { '3': revision } };
  const response = new Response(null, { status: 204 });
  const bodyRead = vi.spyOn(response, 'text');
  reply.mockResolvedValueOnce(response);
  await expect(sendRequest(path, body)).resolves.toBeUndefined();
  expect(bodyRead).not.toHaveBeenCalled();
  expect(events.at(-1)).toMatchObject({ outcome: 'empty', method: 'POST', status: 204 });

  reply
    .mockResolvedValueOnce(new Response(null, { status: 204 }))
    .mockResolvedValueOnce(problem(409, 'conflict', 'stale'))
    .mockResolvedValueOnce(new Response('oops', { status: 503, statusText: 'Later' }));
  await expect(api('session/', undefined, 'DELETE')).rejects.toBeInstanceOf(Failure);
  await expect(api('tastings/8/sharing/', {}, 'PATCH')).rejects.toMatchObject({
    status: 409,
    message: 'stale',
  });
  await expect(api('ready/', undefined, 'GET', { version: 'v1' })).rejects.toMatchObject({
    status: 503,
    message: 'Later',
  });
  expect(events.map((event) => event.outcome)).toEqual([
    'empty',
    'valid',
    'valid',
    'empty',
    'empty',
    'valid',
    'invalid',
  ]);
});

test.each([200, 201])(
  'strict validation checks receipt %i once before exposing data',
  async (status) => {
    reply
      .mockResolvedValueOnce(Response.json(receipt, { status }))
      .mockResolvedValueOnce(Response.json({ ...receipt, id: '8' }, { status }));
    await expect(api('tastings/', {})).resolves.toEqual(receipt);
    await expect(api('tastings/', {})).rejects.toBeInstanceOf(ContractError);
    expect(reply).toHaveBeenCalledTimes(2);
    expect(events).toMatchObject([
      { outcome: 'valid', status },
      {
        outcome: 'invalid',
        status,
        rule: 'type',
        schemaPath: expect.stringMatching(/properties\/id\/type$/),
      },
    ]);
  },
);

test('strict validation checks every cursor page and discarded JSON', async () => {
  const first = { results: [tea], next: 'a/b' };
  reply
    .mockResolvedValueOnce(Response.json(first))
    .mockResolvedValueOnce(Response.json({ results: [{ id: 2 }], next: null }))
    .mockResolvedValueOnce(Response.json(tea, { status: 201 }))
    .mockResolvedValueOnce(Response.json({ id: 1 }));
  await expect(readList(api, 'teas/?archived=true')).rejects.toBeInstanceOf(ContractError);
  expect(reply.mock.calls[1][0]).toBe('/api/v2/teas/?archived=true&cursor=a%2Fb');
  await sendRequest('teas/', { name: 'Leaf', type: 2 });
  await expect(sendRequest('teas/1/', { archive: true }, 'PATCH')).rejects.toBeInstanceOf(
    ContractError,
  );
  expect(events.map((e) => e.outcome)).toEqual(['valid', 'invalid', 'valid', 'invalid']);
});

test('documented and unexpected errors keep Failure even when validation fails', async () => {
  for (const [status, path, body] of [
    [400, 'teas/', { detail: 'Cursor' }],
    [400, 'teas/', {}],
    [403, 'session/', { detail: 'Denied' }],
    [409, 'tastings/', { detail: 'Retry' }],
    [400, 'teas/', null],
  ] as const) {
    reply.mockResolvedValueOnce(
      body && 'detail' in body
        ? problem(status, status === 409 ? 'draft-conflict' : 'invalid-input', body.detail)
        : Response.json(body, { status, headers: { 'Content-Type': 'application/problem+json' } }),
    );
    await expect(api(path, status === 409 ? {} : undefined)).rejects.toMatchObject({ status });
  }

  expect(events.map((e) => e.outcome)).toEqual([
    'valid',
    'invalid',
    'unmatched',
    'valid',
    'invalid',
  ]);
});

test('aborted fetch and body reads are transport failures', async () => {
  const error = new DOMException('Failed', 'AbortError');
  const response = Response.json(receipt);
  vi.spyOn(response, 'text').mockRejectedValue(error);
  reply.mockRejectedValueOnce(error).mockResolvedValueOnce(response);
  await expect(api('session/')).rejects.toBe(error);
  await expect(api('tastings/', {})).rejects.toBe(error);
  expect(events).toEqual([]);
});

test('strict collector exposes a mismatch even when the caller swallowed it', async () => {
  reply.mockResolvedValueOnce(Response.json({ user: null }));
  await api('session/').catch(() => undefined);
  expect(events).toMatchObject([{ outcome: 'invalid', rule: 'required' }]);
});

test('missing data, malformed JSON, unknown routes, wrong statuses and representations are distinct', async () => {
  reply
    .mockResolvedValueOnce(new Response('', { headers: { 'content-type': 'application/json' } }))
    .mockResolvedValueOnce(
      new Response('PRIVATE', { headers: { 'content-type': 'application/json' } }),
    )
    .mockResolvedValueOnce(Response.json(receipt))
    .mockResolvedValueOnce(Response.json(receipt, { status: 202 }))
    .mockResolvedValueOnce(
      new Response(JSON.stringify(receipt), { headers: { 'content-type': 'text/PRIVATE' } }),
    );

  for (const path of ['tastings/', 'tastings/', 'PRIVATE/', 'tastings/', 'tastings/']) {
    await expect(api(path, {})).rejects.toBeInstanceOf(ContractError);
  }

  expect(events.map((event) => event.rule)).toEqual([
    'missing-body',
    'invalid-json',
    'missing-contract',
    'missing-contract',
    'unexpected-representation',
  ]);
  expect(JSON.stringify(events)).not.toContain('PRIVATE');
});

test('a missing required private wheel fails before review while a partial root reaches its guard', async () => {
  const result = {
    id: 1,
    tea,
    started_at: '2026-01-02T03:04:05Z',
    saved_at: '2026-01-02T04:05:06Z',
    tracking: false,
    groups: [],
  };
  const wheel = { id: 1, revision: 2, published: result.started_at, root: null };
  const leaf = { id: revision, kind: 'leaf', en: 'Tea', ua: 'Чай', color: '' };
  const duplicate = { ...wheel, root: { color: 'white', children: [leaf, leaf] } };
  reply
    .mockResolvedValueOnce(Response.json({ ...result, wheel: null }))
    .mockResolvedValueOnce(Response.json({ ...result, wheel }))
    .mockResolvedValueOnce(Response.json({ ...result, wheel: duplicate }));
  await expect(api('tastings/1/')).rejects.toBeInstanceOf(ContractError);
  await expect(api('tastings/1/')).rejects.toBeInstanceOf(ContractError);
  // Node identity remains a separate domain guard after the recursive type check.
  await expect(api('tastings/1/')).resolves.toEqual({ ...result, wheel: duplicate });
});
