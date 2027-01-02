import { afterEach, beforeEach, expect, expectTypeOf, test, vi } from 'vitest';

import type { ResponseObserver } from '@/shared/http';
import {
  ContractError,
  observeContracts,
  type ContractEvent,
} from '@/shared/http/validation/dispatch';
import { submission, type Draft } from '@/features/tasting/models/draft';
import {
  loadTeaOptionsV2,
  readTeaOptionsV2,
  savePendingTastingV2,
  submitTastingV2,
} from '@/features/tasting/services/resources/api';
import type {
  ReceiptResponse,
  SaveBody,
  SessionResponse,
  TeaPageResponse,
} from '@/features/tasting/types/resources';

const request = vi.fn<typeof fetch>();
const events: ContractEvent[] = [];
const draft: Draft = {
  id: '00e610dc-adf8-44a7-a7c2-dc2a89fb492a',
  owner: 'cb20e0ea-8a43-43d6-a190-b93b73547a00',
  revision: 3,
  started: '2026-03-01T10:00:00Z',
  tracking: true,
  picks: { '3dfe3166-6b13-46ee-8c82-cb3adaccbb95': [1] },
  current: 1,
  wheel: { id: 3, revision: 1, published: '2026-02-01', root: { color: '', children: [] } },
  tea: 7,
};
const pending = submission(draft) satisfies SaveBody;
const session: SessionResponse = {
  csrf: 'sample',
  user: {
    id: draft.owner,
    membership: { key: 'free', name: 'Free', benefits: [], ends_at: null, fallback: null },
    premium_styles: false,
    role: 'member',
    image: null,
    name: 'Owner',
  },
};
const receipt: ReceiptResponse = { draft_id: draft.id, id: 4 };
const tea = { id: 7, type: 2, name: 'Spring', type_name: 'Green', archived_at: null };
const page: TeaPageResponse = { results: [tea], next: null };

beforeEach(() => {
  vi.stubGlobal('fetch', request.mockReset());
  events.length = 0;
  return observeContracts((event) => events.push(event));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

test('active options are converted only after all pages and tea types pass validation', async () => {
  const types = [{ id: 2, name: 'Green' }];
  const cursor = 'a/+b:1';
  const other = { ...tea, id: 8, producer: 'Farm', year: 2026 };
  request
    .mockResolvedValueOnce(Response.json({ ...page, next: cursor }))
    .mockResolvedValueOnce(Response.json(types))
    .mockResolvedValueOnce(Response.json({ results: [other], next: null }));
  expect(await loadTeaOptionsV2(() => true)).toEqual({
    teas: [{ ...tea, producer: '', year: null }, other],
    types,
  });
  expect(request.mock.calls.map(([url, init]) => [url, init?.method])).toEqual([
    ['/api/v2/teas/', 'GET'],
    ['/api/v2/tea-types/', 'GET'],
    ['/api/v2/teas/?cursor=a%2F%2Bb%3A1', 'GET'],
  ]);
  expect(events).toHaveLength(3);

  for (const event of events) {
    expect(event).toMatchObject({ status: 200, media: 'application/json', outcome: 'valid' });
  }
});

test('selection rejects archived options, invalid continuations and array/page swaps', async () => {
  request
    .mockResolvedValueOnce(
      Response.json({ results: [{ ...tea, archived_at: draft.started }], next: null }),
    )
    .mockResolvedValueOnce(Response.json([]))
    .mockResolvedValueOnce(Response.json([tea]));
  await expect(loadTeaOptionsV2(() => true)).rejects.toThrow('Archived tea');
  await expect(readTeaOptionsV2({ cursor: '' })).rejects.toThrow('Invalid continuation');
  await expect(readTeaOptionsV2({ cursor: 'a/b' })).rejects.toBeInstanceOf(ContractError);
  expect(request.mock.calls[2][0]).toBe('/api/v2/teas/?cursor=a%2Fb');
});

test('creation and replay use the original stored payload after checking the owner', async () => {
  const locked = { ...draft, tea: 8, pending, notes: 'Later edit' };
  const before = structuredClone(locked);
  const observe = vi.fn<ResponseObserver>();
  const location = '/api/v2/tastings/4/';
  request
    .mockResolvedValueOnce(Response.json(session))
    .mockResolvedValueOnce(Response.json(receipt, { status: 201, headers: { Location: location } }))
    .mockResolvedValueOnce(Response.json(session))
    .mockResolvedValueOnce(Response.json(receipt));
  expect(await savePendingTastingV2(locked, observe)).toEqual(receipt);
  expect(await savePendingTastingV2(locked, observe)).toEqual(receipt);
  expect(locked).toEqual(before);
  expect(observe.mock.calls[0][0].headers.get('Location')).toBe(location);
  expect(observe.mock.calls[1][0].headers.has('Location')).toBe(false);
  const read = ['/api/v2/session/', 'GET', undefined];
  const post = ['/api/v2/tastings/', 'POST', JSON.stringify(pending)];
  expect(request.mock.calls.map(([path, init]) => [path, init?.method, init?.body])).toEqual([
    read,
    post,
    read,
    post,
  ]);
  expect(events).toMatchObject([
    { path: '/api/v2/session/', method: 'GET', status: 200, media: 'application/json' },
    { path: '/api/v2/tastings/', method: 'POST', status: 201, media: 'application/json' },
    { path: '/api/v2/session/', method: 'GET', status: 200, media: 'application/json' },
    { path: '/api/v2/tastings/', method: 'POST', status: 200, media: 'application/json' },
  ]);
});

test('a deferred session read cannot switch the submitted draft or nested observations', async () => {
  const check = Promise.withResolvers<Response>();
  const stored = { ...draft, pending: structuredClone(pending) };
  request.mockReturnValueOnce(check.promise).mockResolvedValueOnce(Response.json(receipt));
  const save = savePendingTastingV2(stored);
  expect(request).toHaveBeenCalledTimes(1);
  stored.id = draft.owner;
  stored.pending.draft_id = stored.id;
  stored.pending.groups[0].picks.push(draft.owner);
  check.resolve(Response.json(session));
  await expect(save).resolves.toEqual(receipt);
  expect(request.mock.calls[1][1]?.body).toBe(JSON.stringify(pending));
});

test('a guest, different owner or changed draft cannot submit a pending save', async () => {
  request
    .mockResolvedValueOnce(Response.json({ csrf: session.csrf, user: null }))
    .mockResolvedValueOnce(Response.json(session));
  await expect(savePendingTastingV2({ ...draft, pending })).rejects.toThrow('Sign in again');
  await expect(savePendingTastingV2({ ...draft, pending, owner: 'other' })).rejects.toThrow(
    'Sign in again',
  );
  await expect(savePendingTastingV2({ ...draft, pending, id: 'other' })).rejects.toThrow(
    'Unexpected pending draft',
  );
  expect(request.mock.calls.map(([url]) => url)).toEqual(['/api/v2/session/', '/api/v2/session/']);
});

test('only one tea source with an exact ID and a valid pinned wheel reaches the server', async () => {
  const inline = { name: 'Mist', type: 2 };
  expectTypeOf<{ tea: string }>().not.toMatchTypeOf<Pick<SaveBody, 'tea'>>();
  await expect(submitTastingV2({ ...pending, tea: 7, inline })).rejects.toThrow('one tea source');
  await expect(submitTastingV2({ ...pending, wheel: 0 })).rejects.toThrow('wheel ID');

  for (const tea of [0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1]) {
    await expect(submitTastingV2({ ...pending, tea })).rejects.toThrow('Invalid tea');
  }

  expect(request).not.toHaveBeenCalled();
  const body = submission({
    ...draft,
    tea: undefined,
    inline: { ...inline, producer: '', year: null },
  });
  request.mockResolvedValueOnce(Response.json(receipt));
  await expect(submitTastingV2(body)).resolves.toEqual(receipt);
  expect(request.mock.calls[0][1]?.body).toBe(JSON.stringify(body));
});

test.each([200, 201])(
  'a %i receipt needs both a valid schema and a matching draft',
  async (status) => {
    request
      .mockResolvedValueOnce(Response.json({ ...receipt, draft_id: draft.owner }, { status }))
      .mockResolvedValueOnce(
        Response.json({ ...receipt, id: Number.MAX_SAFE_INTEGER + 1 }, { status }),
      )
      .mockResolvedValueOnce(Response.json({ ...receipt, id: '4' }, { status }))
      .mockResolvedValueOnce(
        new Response(null, { status, headers: { 'Content-Type': 'application/json' } }),
      );
    await expect(submitTastingV2(pending)).rejects.toThrow('Unexpected receipt');
    await expect(submitTastingV2(pending)).rejects.toThrow('Unexpected receipt');
    await expect(submitTastingV2(pending)).rejects.toBeInstanceOf(ContractError);
    await expect(submitTastingV2(pending)).rejects.toBeInstanceOf(ContractError);
    expect(events.map((event) => event.outcome)).toEqual(['valid', 'valid', 'invalid', 'invalid']);
  },
);

test('a changed replay surfaces its conflict and leaves the stored payload untouched', async () => {
  const changed = { ...pending, rating: 3 };
  const before = structuredClone(changed);
  const problem = {
    type: 'urn:tea-taster:problem:draft-conflict',
    title: 'Conflict',
    detail: 'The draft was saved with different content.',
    status: 409,
  };
  request.mockResolvedValueOnce(
    Response.json(problem, {
      status: 409,
      headers: { 'Content-Type': 'application/problem+json' },
    }),
  );
  await expect(submitTastingV2(changed)).rejects.toMatchObject({ status: 409, problem });
  expect(changed).toEqual(before);
  expect(events).toMatchObject([
    { method: 'POST', status: 409, media: 'application/problem+json', outcome: 'valid' },
  ]);
});
