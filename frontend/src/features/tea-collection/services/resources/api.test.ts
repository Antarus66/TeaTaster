import { afterEach, beforeEach, expect, expectTypeOf, test, vi } from 'vitest';

import type { ResponseObserver } from '@/shared/http';
import {
  ContractError,
  observeContracts,
  type ContractEvent,
} from '@/shared/http/validation/dispatch';
import {
  createTeaV2,
  loadTeasV2,
  readTeaPageV2,
  readTeaTypesV2,
  readTeaV2,
  updateTeaV2,
} from '@/features/tea-collection/services/resources/api';
import type {
  CreateTeaBody,
  TeaPageResponse,
  TeaResponse,
  UpdateTeaBody,
} from '@/features/tea-collection/types/resources';

const request = vi.fn<typeof fetch>();
const events: ContractEvent[] = [];
const body = { name: 'Spring', type: 2, year: 2025 } satisfies CreateTeaBody;
const tea = { ...body, id: 7, type_name: 'Green', archived_at: null } satisfies TeaResponse;
const tag = '"seen,exactly"';
const detail = '/api/v2/teas/7/';

beforeEach(() => {
  vi.stubGlobal('fetch', request.mockReset());
  document.cookie = 'csrftoken=test-token';
  events.length = 0;
  return observeContracts((event) => events.push(event));
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.cookie = 'csrftoken=; max-age=0';
});

test('type array, filtered pages and signed continuations retain their own contracts', async () => {
  const kinds = [{ id: 2, name: 'Green' }];
  const cursor = 'a/+b:1';
  const link = '</api/v2/teas/?archived=false&cursor=a%2F%2Bb%3A1>; rel="next"';
  const first: TeaPageResponse = { results: [tea], next: cursor };
  const last: TeaPageResponse = { results: [], next: null };
  const observe = vi.fn<ResponseObserver>();
  request
    .mockResolvedValueOnce(Response.json(kinds))
    .mockResolvedValueOnce(Response.json(first, { headers: { Link: link } }))
    .mockResolvedValueOnce(Response.json(last));
  expect(await readTeaTypesV2()).toEqual(kinds);
  expect(await readTeaPageV2({ archived: false }, observe)).toEqual(first);
  expect(observe.mock.calls[0][0].headers.get('Link')).toBe(link);
  expect(await readTeaPageV2({ archived: false, cursor })).toEqual(last);
  expect(request.mock.calls.map(([url, options]) => [url, options?.method])).toEqual([
    ['/api/v2/tea-types/', 'GET'],
    ['/api/v2/teas/?archived=false', 'GET'],
    ['/api/v2/teas/?archived=false&cursor=a%2F%2Bb%3A1', 'GET'],
  ]);
  expect(events.map((event) => event.path)).toEqual([
    '/api/v2/tea-types/',
    '/api/v2/teas/',
    '/api/v2/teas/',
  ]);

  for (const event of events) {
    expect(event).toMatchObject({ status: 200, media: 'application/json', outcome: 'valid' });
  }
});

test('archived pages preserve the filter and reject repeated cursors', async () => {
  const archived = { ...tea, archived_at: '2026-03-01T10:00:00Z' };
  request
    .mockResolvedValueOnce(Response.json({ results: [archived], next: 'same' }))
    .mockResolvedValueOnce(Response.json({ results: [{ ...archived, id: 9 }], next: 'same' }));
  await expect(loadTeasV2({ archived: true }, () => true)).rejects.toThrow('Invalid continuation');
  expect(request.mock.calls.map(([url]) => url)).toEqual([
    '/api/v2/teas/?archived=true',
    '/api/v2/teas/?archived=true&cursor=same',
  ]);
});

test('creation returns the located tea and PATCH sends only intended fields with the observed ETag', async () => {
  const change = { producer: 'Farm' } satisfies UpdateTeaBody;
  const updated = { ...tea, ...change };
  const observe = vi.fn<ResponseObserver>();
  request
    .mockResolvedValueOnce(Response.json(tea, { status: 201, headers: { Location: detail } }))
    .mockResolvedValueOnce(Response.json(tea, { headers: { ETag: tag } }))
    .mockResolvedValueOnce(Response.json(updated, { headers: { ETag: '"edited"' } }));
  expect(await createTeaV2(body, observe)).toEqual(tea);
  expect(observe.mock.calls[0][0].headers.get('Location')).toBe(detail);
  expect(await readTeaV2(tea.id, observe)).toEqual(tea);
  expect(observe.mock.calls[1][0].headers.get('ETag')).toBe(tag);
  expect(await updateTeaV2(tea.id, change, tag, observe)).toEqual(updated);
  expect(observe.mock.calls[2][0].headers.get('ETag')).toBe('"edited"');
  expect(request.mock.calls.map(([path, init]) => [path, init?.method, init?.body])).toEqual([
    ['/api/v2/teas/', 'POST', JSON.stringify(body)],
    [detail, 'GET', undefined],
    [detail, 'PATCH', JSON.stringify(change)],
  ]);
  expect(request.mock.calls[2][1]?.headers).toEqual({
    'Content-Type': 'application/json',
    'X-CSRFToken': 'test-token',
    'If-Match': tag,
  });
  expect(events).toMatchObject([
    { path: '/api/v2/teas/', method: 'POST', status: 201, media: 'application/json' },
    { path: '/api/v2/teas/{id}/', method: 'GET', status: 200, media: 'application/json' },
    { path: '/api/v2/teas/{id}/', method: 'PATCH', status: 200, media: 'application/json' },
  ]);
});

test('invalid years cannot become a clear-year command during JSON conversion', async () => {
  for (const year of [NaN, Infinity, -Infinity, -1, 0, 1.5, 10000]) {
    await expect(createTeaV2({ ...body, year })).rejects.toThrow('Invalid tea year');
    await expect(updateTeaV2(tea.id, { year }, tag)).rejects.toThrow('Invalid tea year');
  }

  expect(request).not.toHaveBeenCalled();
});

test('create and patch keep omitted, explicit null and boundary years distinct', async () => {
  for (const fields of [{}, { year: null }, { year: 1 }, { year: 9999 }]) {
    const create = { name: body.name, type: body.type, ...fields };
    const change = { producer: 'Farm', ...fields };
    request
      .mockResolvedValueOnce(Response.json({ ...tea, ...fields }, { status: 201 }))
      .mockResolvedValueOnce(Response.json({ ...tea, ...change }));
    await createTeaV2(create);
    await updateTeaV2(tea.id, change, tag);
    expect(request.mock.calls.at(-2)?.[1]?.body).toBe(JSON.stringify(create));
    expect(request.mock.calls.at(-1)?.[1]?.body).toBe(JSON.stringify(change));
  }
});

test('invalid inputs never reach fetch', async () => {
  expectTypeOf<{ name: string; type: string }>().not.toMatchTypeOf<CreateTeaBody>();
  expectTypeOf<{ archive: string }>().not.toMatchTypeOf<UpdateTeaBody>();

  for (const id of [-1, 0, 1.5, Number.MAX_SAFE_INTEGER + 1]) {
    await expect(readTeaV2(id)).rejects.toThrow('Invalid tea');
    await expect(createTeaV2({ ...body, type: id })).rejects.toThrow('Invalid tea');
    await expect(updateTeaV2(tea.id, { type: id }, tag)).rejects.toThrow('Invalid tea');
  }

  for (const proof of ['', '*', 'W/"weak"', '"one","two"']) {
    await expect(updateTeaV2(tea.id, { archive: false }, proof)).rejects.toThrow('strong ETag');
  }

  await expect(readTeaPageV2({ cursor: '' })).rejects.toThrow('Invalid continuation');
  await expect(updateTeaV2(tea.id, {}, tag)).rejects.toThrow('Missing tea change');
  await expect(Reflect.apply(readTeaPageV2, null, [{ archived: 'false' }])).rejects.toThrow(
    'Invalid archive filter',
  );
  await expect(
    Reflect.apply(updateTeaV2, null, [tea.id, { archive: 'false' }, tag]),
  ).rejects.toThrow('Invalid archive change');
  expect(request).not.toHaveBeenCalled();
});

test('a stale decision receives a problem without retry while a wrong tea fails independently', async () => {
  const problem = {
    type: 'urn:tea-taster:problem:stale',
    title: 'Precondition failed',
    detail: 'Refresh the current version',
    status: 412,
  };
  request
    .mockResolvedValueOnce(
      Response.json(problem, {
        status: 412,
        headers: { 'Content-Type': 'application/problem+json' },
      }),
    )
    .mockResolvedValueOnce(Response.json({ ...tea, id: 9 }));
  await expect(updateTeaV2(tea.id, { archive: true }, tag)).rejects.toMatchObject({
    status: 412,
    problem,
  });
  expect(request).toHaveBeenCalledTimes(1);
  await expect(readTeaV2(tea.id)).rejects.toThrow('Unexpected tea');
  expect(events).toMatchObject([
    { method: 'PATCH', status: 412, media: 'application/problem+json', outcome: 'valid' },
    { method: 'GET', status: 200, outcome: 'valid' },
  ]);
});

test('ignored writes must still return a valid body at the operation-specific status', async () => {
  request
    .mockResolvedValueOnce(Response.json(tea, { status: 200 }))
    .mockResolvedValueOnce(Response.json({}, { status: 200 }))
    .mockResolvedValueOnce(new Response(null, { status: 204 }));
  await expect(createTeaV2(body)).rejects.toBeInstanceOf(ContractError);
  await expect(updateTeaV2(tea.id, { archive: true }, tag)).rejects.toBeInstanceOf(ContractError);
  await expect(updateTeaV2(tea.id, { archive: false }, tag)).rejects.toBeInstanceOf(ContractError);
  expect(events.map((event) => event.outcome)).toEqual(['unmatched', 'invalid', 'unmatched']);
});
