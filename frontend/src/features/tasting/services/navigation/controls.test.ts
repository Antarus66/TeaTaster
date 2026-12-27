import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { api, navigate, resetDiscovery } from '@/shared/http';
import { publishedWheel } from '@/shared/models/wheel';
import { submission, type Draft } from '@/features/tasting/models/draft';
import { readCurrentWheel, readPinnedWheel, loadTeaOptions } from '@/features/tasting/services/api';
import { key, load, write } from '@/features/tasting/services/drafts';
import { saveTasting } from '@/features/tasting/services/saveTasting';
import { translatedWheel } from '@/features/tasting/services/wheelLabels';

const media = 'application/vnd.tea-taster+json';
const owner = '23acdd77-5a8d-4c28-92cb-1256585286b9';
const transport = vi.fn<typeof fetch>();
const href = (path: string) => ({ href: '/api/v2/' + path });

function post(path: string, input: string) {
  return {
    ...href(path),
    input,
    type: 'application/json',
    method: 'POST',
    requires: ['csrf'],
    values: {},
  };
}

function sessionData(id = owner) {
  return { user: { id, name: 'Owner', role: 'member', image: null }, csrf: 'proof' };
}

function session(id = owner) {
  return Response.json(
    {
      data: sessionData(id),
      _links: {
        'current-wheel': href('wheels/current/'),
        wheel: href('wheels/{id}/'),
        'tea-types': href('tea-types/'),
        teas: href('teas/{?archived}'),
        tasting: href('tastings/{id}/'),
        timeline: href('tastings/{?aroma,end,name,page,producer,rating,start,type,zone}'),
        trash: href('trash/'),
      },
      _actions: {
        'create-tea': post('teas/', 'create-tea'),
        'save-tasting': post('tastings/', 'save-tasting'),
        'sign-out': { ...post('session/', 'sign-out'), type: 'none', method: 'DELETE' },
      },
    },
    { headers: { 'Content-Type': media } },
  );
}

beforeEach(() => {
  document.documentElement.dataset.teaApi = 'v2';
  vi.stubGlobal('fetch', transport.mockReset());
});

afterEach(() => {
  localStorage.removeItem(key);
  resetDiscovery();
  delete document.documentElement.dataset.teaApi;
  vi.unstubAllGlobals();
});

const leaf = {
  id: '1187b1ea-5453-42e5-b19c-0f54857cf029',
  kind: 'leaf',
  en: 'Tea',
  ua: 'Чай',
  color: '',
};
const source: Draft = {
  owner,
  id: 'a4d912da-645f-4464-90f4-4a2d5a4ce300',
  revision: 4,
  tea: 2,
  tracking: false,
  started: '2026-03-01T10:00:00Z',
  editedAt: 1,
  picks: { [leaf.id]: [] },
  current: 1,
  wheel: publishedWheel({
    id: 3,
    revision: 1,
    published: '2026-03-01T10:00:00Z',
    root: { color: '', children: [leaf] },
  }),
};
const pending = submission(source);
const headers = { 'Content-Type': media };
const receipt = { draft_id: source.id, id: 8 };

function operations() {
  return { request: api, acknowledge: vi.fn(), edit: vi.fn(), refresh: vi.fn() };
}

test('replays the exact stored bytes after a lost response and accepts a purged receipt', async () => {
  const actions = operations();
  write({ schema: 4, slots: { [owner]: [{ ...source, pending }] } });
  const read = () => load(true).slots[owner][0];
  const before = localStorage.getItem(key);
  delete document.documentElement.dataset.teaApi;
  transport
    .mockResolvedValueOnce(Response.json(sessionData()))
    .mockRejectedValueOnce(Error('lost'));
  await expect(saveTasting(read(), actions)).rejects.toThrow('lost');
  expect(localStorage.getItem(key)).toBe(before);
  document.documentElement.dataset.teaApi = 'v2';
  resetDiscovery();
  transport
    .mockResolvedValueOnce(session())
    .mockResolvedValueOnce(Response.json({ data: receipt, _links: {}, _actions: {} }, { headers }));
  expect(await saveTasting(read(), actions)).toBe('saved');
  expect(transport.mock.calls.map(([url, init]) => [url, init?.body])).toEqual([
    ['/api/v1/session/', undefined],
    ['/api/v1/tastings/', JSON.stringify(pending)],
    ['/api/v2/session/', undefined],
    ['/api/v2/tastings/', JSON.stringify(pending)],
  ]);
  expect(transport.mock.calls[3][1]).toMatchObject({
    method: 'POST',
    headers: { Accept: media, 'X-CSRFToken': 'proof' },
  });
  expect(actions.acknowledge).toHaveBeenCalledExactlyOnceWith(source.id, 4, 8);
  expect(actions.edit).not.toHaveBeenCalled();
  expect(localStorage.getItem(key)).toBe(before);
});

test('a v2 interruption can roll back to v1 with identical pending bytes', async () => {
  const actions = operations();
  write({ schema: 4, slots: { [owner]: [{ ...source, pending }] } });
  const read = () => load(true).slots[owner][0];
  const locked = read();
  const before = localStorage.getItem(key);
  transport.mockResolvedValueOnce(session()).mockRejectedValueOnce(Error('lost'));
  const sent = saveTasting(locked, actions);

  if (locked.pending) locked.pending.notes = 'later';

  await expect(sent).rejects.toThrow('lost');
  expect(actions.acknowledge).not.toHaveBeenCalled();
  expect(localStorage.getItem(key)).toBe(before);
  resetDiscovery();
  delete document.documentElement.dataset.teaApi;
  transport
    .mockResolvedValueOnce(Response.json(sessionData()))
    .mockResolvedValueOnce(Response.json(receipt));
  expect(await saveTasting(read(), actions)).toBe('saved');
  expect(transport.mock.calls.map(([url, init]) => [url, init?.body])).toEqual([
    ['/api/v2/session/', undefined],
    ['/api/v2/tastings/', JSON.stringify(pending)],
    ['/api/v1/session/', undefined],
    ['/api/v1/tastings/', JSON.stringify(pending)],
  ]);
  expect(actions.acknowledge).toHaveBeenCalledExactlyOnceWith(source.id, 4, 8);
});

test('injected readers stay isolated from the active browser session', async () => {
  const injected = vi
    .fn()
    .mockResolvedValueOnce(source.wheel)
    .mockResolvedValueOnce({ results: [], next: null })
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce(sessionData())
    .mockResolvedValueOnce(receipt);
  expect(await readPinnedWheel(injected, source.wheel.id)).toBe(source.wheel);
  expect(await loadTeaOptions(injected, () => true)).toEqual({ teas: [], types: [] });
  expect(await saveTasting({ ...source, pending }, { ...operations(), request: injected })).toBe(
    'saved',
  );
  expect(transport).not.toHaveBeenCalled();
});

test('owner changes, conflicts and mismatched receipts preserve the original pending revision', async () => {
  const actions = operations();
  const locked = { ...source, pending };
  const before = structuredClone(locked);
  transport
    .mockResolvedValueOnce(session(leaf.id))
    .mockResolvedValueOnce(session())
    .mockResolvedValueOnce(
      Response.json(
        {
          type: 'urn:tea-taster:problem:conflict',
          title: 'Conflict',
          status: 409,
          detail: 'Changed.',
        },
        { status: 409, headers: { 'Content-Type': 'application/problem+json' } },
      ),
    )
    .mockResolvedValueOnce(session())
    .mockResolvedValueOnce(
      Response.json(
        { data: { ...receipt, draft_id: leaf.id }, _links: {}, _actions: {} },
        { headers },
      ),
    );
  await expect(saveTasting(locked, actions)).rejects.toThrow('Sign in again');
  expect(actions.refresh).toHaveBeenCalledOnce();
  expect(transport).toHaveBeenCalledTimes(1);
  await expect(saveTasting(locked, actions)).rejects.toMatchObject({ status: 409 });
  expect(transport).toHaveBeenCalledTimes(3);
  await expect(saveTasting(locked, actions)).rejects.toThrow('Unexpected receipt');
  await expect(saveTasting({ ...locked, id: leaf.id }, actions)).rejects.toThrow('pending');
  expect(transport).toHaveBeenCalledTimes(5);
  expect(locked).toEqual(before);
  expect(actions.acknowledge).not.toHaveBeenCalled();
  expect(actions.edit).not.toHaveBeenCalled();
});

test('a fresh save persists the exact pending revision before rediscovery and a 201', async () => {
  const actions = operations();
  actions.edit.mockImplementation(async (change: (value: Draft) => Draft) => {
    expect(transport).not.toHaveBeenCalled();
    expect(change(source)).toEqual({ ...source, pending });
    return true;
  });
  transport
    .mockResolvedValueOnce(session())
    .mockResolvedValueOnce(
      Response.json(
        { data: receipt, _links: { review: href('tastings/8/') }, _actions: {} },
        { status: 201, headers },
      ),
    );
  expect(await saveTasting(source, actions)).toBe('saved');
  expect(transport.mock.calls[1][1]?.body).toBe(JSON.stringify(pending));
  expect(actions.acknowledge).toHaveBeenCalledExactlyOnceWith(source.id, 5, 8);
});

test('current and historical wheel discovery keeps labels separate from stored draft data', async () => {
  const original = source.wheel;
  const translated = {
    ...original,
    root: { ...original.root, children: [{ ...leaf, cs: 'Čaj' }] },
  };
  const wheel = (id: number) =>
    Response.json(
      { data: { ...translated, id }, _links: { self: href('wheels/' + id + '/') }, _actions: {} },
      { headers },
    );
  transport
    .mockResolvedValueOnce(session())
    .mockResolvedValueOnce(wheel(5))
    .mockResolvedValueOnce(wheel(3));
  await navigate('v2_session');
  expect((await readCurrentWheel()).id).toBe(5);
  const historical = publishedWheel(await readPinnedWheel(api, original.id));
  expect(translatedWheel(original, historical, false)).toEqual(translated);
  expect(original.root.children[0].cs).toBeUndefined();
  expect(transport.mock.calls.map(([url]) => url)).toEqual([
    '/api/v2/session/',
    '/api/v2/wheels/current/',
    '/api/v2/wheels/3/',
  ]);
});

test('the picker follows the collection controls but refuses an archived selection', async () => {
  const tea = { id: 2, type_name: 'Green', type: 1, name: 'Spring', archived_at: null };
  const types = () =>
    Response.json(
      { data: [{ id: 1, name: 'Green' }], _links: { self: href('tea-types/') }, _actions: {} },
      { headers },
    );
  function page(archived: boolean) {
    const patch = (input: string) => ({
      ...post('teas/2/', input),
      method: 'PATCH',
      requires: ['csrf', 'if-match'],
      validator: '"row"',
    });
    const transition = archived ? 'reactivate' : 'archive';
    const row = { ...tea, archived_at: archived ? source.started : null };
    return Response.json(
      {
        data: { results: [row], next: null },
        _links: { self: href('teas/') },
        _actions: {},
        _items: {
          2: {
            _links: { self: href('teas/2/') },
            _actions: {
              'edit-tea': patch('edit-tea'),
              [transition]: { ...patch(transition), values: { archive: !archived } },
            },
          },
        },
      },
      { headers },
    );
  }
  transport
    .mockResolvedValueOnce(session())
    .mockResolvedValueOnce(page(false))
    .mockResolvedValueOnce(types())
    .mockResolvedValueOnce(page(true))
    .mockResolvedValueOnce(types());
  await navigate('v2_session');
  const options = await loadTeaOptions(api, () => true);
  expect(options.teas).toEqual([{ ...tea, producer: '', year: null }]);
  expect(options.types).toEqual([{ id: 1, name: 'Green' }]);
  await expect(loadTeaOptions(api, () => true)).rejects.toThrow('Archived tea');
  expect(transport.mock.calls.map(([url]) => url)).toEqual([
    '/api/v2/session/',
    '/api/v2/teas/',
    '/api/v2/tea-types/',
    '/api/v2/teas/',
    '/api/v2/tea-types/',
  ]);
});
