import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { api, Failure, sendRequest, type ResponseMetadata } from '@/shared/http/client';
import {
  ContractError,
  observeContracts,
  type ContractEvent,
} from '@/shared/http/validation/dispatch';

const events: ContractEvent[] = [];
const reply = vi.fn<typeof fetch>();
const options = { version: 'v2' } as const;
const missing = {
  type: 'urn:tea-taster:problem:not-found',
  title: 'Not Found',
  status: 404,
  detail: 'The requested resource is unavailable.',
};

beforeEach(() => {
  events.length = 0;
  vi.stubGlobal('fetch', reply.mockReset());
  return observeContracts((event) => events.push(event));
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.cookie = 'csrftoken=; max-age=0';
});

test('only explicitly supported relative paths can receive credentials or proofs', async () => {
  document.cookie = 'csrftoken=PRIVATE';

  for (const path of [
    'https://other.invalid/',
    '//other.invalid/',
    '/api/v1/session/',
    '..\\v1/session/',
    '../v1/session/',
    'wheels/%2E%2e/%2e./v1/session/',
    'wheels/..%2f../v1/session/',
    'wheels/current/#fragment',
  ]) {
    await expect(api(path, undefined, 'GET', options)).rejects.toThrow('relative API path');
  }

  for (const invalid of [
    { version: 'v3' },
    { version: 'v1' },
    'legacy',
    { ...options, revision: 'PRIVATE' },
  ]) {
    await expect(
      Reflect.apply(api, null, ['wheels/current/', {}, 'POST', invalid]),
    ).rejects.toThrow();
  }

  await expect(
    api('wheels/current/', {}, 'POST', { ...options, ifMatch: 'W/"weak"' }),
  ).rejects.toThrow();
  expect(reply).not.toHaveBeenCalled();
});

test('HEAD exposes response metadata, checks failures and never reads a representation', async () => {
  const onResponse = vi.fn<(response: ResponseMetadata) => void>();
  const success = new Response(null, { headers: { 'Content-Type': 'application/json' } });
  const failure = new Response(null, { status: 404 });
  const reads = [success, failure].map((response) => vi.spyOn(response, 'text'));
  reply.mockResolvedValueOnce(success).mockResolvedValueOnce(failure);
  await sendRequest('wheels/current/', undefined, 'HEAD', { ...options, onResponse });
  await expect(
    sendRequest('wheels/3/', undefined, 'HEAD', { ...options, onResponse }),
  ).rejects.toMatchObject({ status: 404 });
  expect(onResponse.mock.calls.map(([metadata]) => metadata.status)).toEqual([200, 404]);
  expect(onResponse.mock.calls[0][0].headers.get('content-type')).toBe('application/json');
  expect(reply.mock.calls[0]).toEqual([
    '/api/v2/wheels/current/',
    expect.objectContaining({ method: 'HEAD' }),
  ]);
  expect(events).toHaveLength(0);

  for (const read of reads) expect(read).not.toHaveBeenCalled();
});

test('a v2 GET must return a JSON body even when ignored', async () => {
  for (const [body, rule] of [
    ['', 'missing-body'],
    ['PRIVATE', 'invalid-json'],
  ]) {
    reply.mockResolvedValueOnce(
      new Response(body, { headers: { 'Content-Type': 'application/json' } }),
    );
    await expect(sendRequest('wheels/current/', undefined, 'GET', options)).rejects.toBeInstanceOf(
      ContractError,
    );
    expect(events.at(-1)).toMatchObject({
      path: '/api/v2/wheels/current/',
      outcome: 'invalid',
      rule,
    });
  }

  expect(JSON.stringify(events)).not.toContain('PRIVATE');
});

test('narrow a v2 problem by media and actual status and never include private extensions', async () => {
  const headers = { 'Content-Type': 'Application/Problem+JSON; charset=utf-8' };
  const response = Response.json(missing, { status: 404, headers });
  const read = vi.spyOn(response, 'text');
  reply.mockResolvedValueOnce(response);
  const onResponse = vi.fn<(response: ResponseMetadata) => void>();
  await expect(
    api('wheels/3/?q=PRIVATE', undefined, 'GET', { ...options, onResponse }),
  ).rejects.toMatchObject({
    status: 404,
    message: missing.detail,
    problem: missing,
  });
  expect(read).toHaveBeenCalledOnce();
  expect(onResponse).toHaveBeenCalledOnce();
  expect(events).toMatchObject([
    {
      path: '/api/v2/wheels/{id}/',
      outcome: 'valid',
      status: 404,
      media: 'application/problem+json',
    },
  ]);

  for (const invalid of [
    Response.json({ ...missing, status: 403 }, { status: 404, headers }),
    Response.json({ ...missing, title: null }, { status: 404, headers }),
    Response.json({ ...missing, type: 'PRIVATE' }, { status: 404, headers }),
    Response.json(
      { ...missing, errors: [{ pointer: 5, code: 'PRIVATE' }] },
      { status: 404, headers },
    ),
    Response.json({ ...missing, instance: 'PRIVATE' }, { status: 404, headers }),
    Response.json({ detail: 'PRIVATE' }, { status: 404, headers }),
    Response.json(missing, { status: 404 }),
    new Response('PRIVATE', { status: 404, headers }),
  ]) {
    reply.mockResolvedValueOnce(invalid);
    await expect(api('wheels/3/', undefined, 'GET', options)).rejects.toMatchObject({
      status: 404,
      message: 'HTTP 404',
      problem: undefined,
    });
    expect(events.at(-1)).toMatchObject({ outcome: 'invalid', status: 404 });
  }

  expect(JSON.stringify(events)).not.toContain('PRIVATE');
});

test('project only the documented field pointers and codes from a v2 problem', async () => {
  const invalid = {
    type: 'urn:tea-taster:problem:invalid-input',
    title: 'Bad Request',
    status: 400,
    detail: 'Check the request.',
    errors: [{ pointer: '/groups/1/seconds', code: 'invalid' }],
  };
  reply.mockResolvedValueOnce(
    Response.json(invalid, {
      status: 400,
      headers: { 'content-type': 'application/problem+json' },
    }),
  );
  const failure = await api('fixture/', {}, 'POST', options).catch((error: unknown) => error);
  expect(failure).toBeInstanceOf(Failure);
  expect(failure).toHaveProperty('problem', invalid);
  expect(JSON.stringify([events, failure])).not.toContain('PRIVATE');
});

test.each([
  [429, '30', '30'],
  [502, 'Wed, 21 Oct 2037 07:28:00 GMT', 'Wed, 21 Oct 2037 07:28:00 GMT'],
  [502, 'PRIVATE', undefined],
] as const)(
  'non-JSON %i preserves retry guidance and never replays a write (case %#)',
  async (status, header, retryAfter) => {
    document.cookie = 'csrftoken=sample';
    const onResponse = vi.fn<(response: ResponseMetadata) => void>();
    reply.mockResolvedValue(
      new Response('<p>PRIVATE</p>', {
        status,
        statusText: 'PRIVATE',
        headers: { 'Retry-After': header, 'Content-Type': 'text/html' },
      }),
    );
    await expect(
      sendRequest('fixture/', { notes: 'PRIVATE' }, 'PATCH', {
        ...options,
        onResponse,
        ifMatch: '"current"',
      }),
    ).rejects.toMatchObject({
      status,
      message: 'HTTP ' + status,
      retryAfter,
    });
    expect(reply).toHaveBeenCalledExactlyOnceWith(
      '/api/v2/fixture/',
      expect.objectContaining({
        mode: 'same-origin',
        credentials: 'same-origin',
        redirect: 'error',
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': 'sample',
          'If-Match': '"current"',
        },
      }),
    );
    expect(onResponse).toHaveBeenCalledOnce();
    expect(JSON.stringify(events)).not.toContain('PRIVATE');
  },
);

test('a signal can cancel an in-progress v2 read without reporting a response', async () => {
  const controller = new AbortController();
  const { signal } = controller;
  const onResponse = vi.fn<(response: ResponseMetadata) => void>();
  const response = Response.json(missing, { status: 404 });
  const reading = Promise.withResolvers<string>();
  const started = Promise.withResolvers<void>();
  vi.spyOn(response, 'text').mockImplementation(() => {
    started.resolve();
    return reading.promise;
  });
  reply.mockResolvedValueOnce(response);
  const result = api('wheels/3/', undefined, 'GET', { ...options, signal, onResponse });
  await started.promise;
  controller.abort();
  reading.reject(signal.reason);
  await expect(result).rejects.toBe(signal.reason);
  expect(reply.mock.calls[0][1]?.signal).toBe(signal);
  expect(onResponse).not.toHaveBeenCalled();
  expect(events).toHaveLength(0);
});
