import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { navigate, resetDiscovery } from '@/shared/http';
import { useHistory } from '@/features/history/hooks/useHistory';
import { loadTrash, restoreTasting } from '@/features/history/services/historyService';
import { confirmPurge, purgeTrash } from '@/features/history/services/purgeConfirmed';

const request = vi.fn<typeof fetch>();
const current = () => true;
const base = '/api/v2/';
const href = (path: string) => ({ href: base + path });
const media = 'application/vnd.tea-taster+json';
const post = (path: string, input: string) => ({
  ...href(path),
  method: 'POST',
  type: 'application/json',
  values: {},
  input,
  requires: ['csrf'],
});
const types = { data: [], _links: { self: href('tea-types/') }, _actions: {} };
const version = (id: number) => '7f24a845-3786-484e-91e8-' + String(id).padStart(12, '0');

function reply(value: unknown, headers: HeadersInit = {}) {
  return new Response(JSON.stringify(value), { headers: { 'Content-Type': media, ...headers } });
}

async function member(id = version(1)) {
  request.mockResolvedValueOnce(
    reply({
      data: {
        user: {
          id,
          name: 'Test',
          membership: { key: 'free', name: 'Free', benefits: [], ends_at: null, fallback: null },
          premium_styles: false,
          role: 'member',
          image: null,
        },
        csrf: 'proof',
      },
      _links: {
        'current-wheel': href('wheels/current/'),
        wheel: href('wheels/{id}/'),
        terms: href('account/terms/'),
        account: href('account/'),
        membership: href('membership/'),
        'tea-types': href('tea-types/'),
        teas: href('teas/{?archived}'),
        timeline: href('tastings/{?aroma,end,name,page,producer,rating,start,type,zone}'),
        tasting: href('tastings/{id}/'),
        trash: href('trash/'),
      },
      _actions: {
        'create-tea': post('teas/', 'create-tea'),
        'save-tasting': post('tastings/', 'save-tasting'),
        'sign-out': { ...post('session/', 'sign-out'), method: 'DELETE', type: 'none' },
      },
    }),
  );
  await navigate('v2_session');
}

beforeEach(async () => {
  vi.stubGlobal('fetch', request.mockReset());
  await member();
  request.mockClear();
});

afterEach(() => {
  cleanup();
  resetDiscovery();
  vi.unstubAllGlobals();
});

function timeline(path: string, next?: string, prev?: string) {
  const links = {
    self: href(path),
    ...(next && { next: href(next) }),
    ...(prev && { prev: href(prev) }),
  };
  const nav = [
    prev && '<' + base + prev + '>; rel="prev"',
    next && '<' + base + next + '>; rel="next"',
  ]
    .filter(Boolean)
    .join(', ');
  return reply(
    {
      data: { total: 42, results: [], aromas: [], profile_faces: [] },
      _links: links,
      _items: {},
      _actions: {},
    },
    nav ? { Link: nav } : {},
  );
}

test('timeline uses the offered continuation bytes, resets filters and honors a missing link', async () => {
  const zone = encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone);
  const first = 'tastings/?page=1&zone=' + zone;
  const second = 'tastings/?zone=' + zone + '&page=2';
  const query = 'tastings/?name=a+%26+b&type=4&rating=3&page=1&zone=' + zone;

  for (const rows of [
    timeline(first, second),
    timeline(second, undefined, first),
    timeline(first, second),
    timeline(query),
  ]) {
    request.mockResolvedValueOnce(rows).mockResolvedValueOnce(reply(types));
  }

  const { result } = renderHook(useHistory);
  await waitFor(() => expect(result.current.canNext).toBe(true));
  act(() => result.current.goToPage(2));
  await waitFor(() => expect(result.current.canPrevious).toBe(true));
  expect(result.current.canNext).toBe(false);
  act(() => result.current.goToPage(3));
  expect(result.current.page).toBe(2);
  act(() => result.current.goToPage(1));
  await waitFor(() => expect(result.current.canNext).toBe(true));
  act(() => result.current.update({ name: 'a & b', rating: '3', type: '4' }));
  await waitFor(() => expect(result.current.pending).toBe(false));
  expect(result.current.canNext).toBe(false);
  expect(request.mock.calls.map(([url]) => url)).toEqual(
    [first, second, first, query].flatMap((path) => [base + path, base + 'tea-types/']),
  );
});

function trash(
  ids: number[],
  next: string | null = null,
  purge = 'trash/purges/',
  continuation = next,
) {
  const results = ids.map((id) => ({
    id,
    entry_version: version(id),
    tracking: false,
    started_at: '2026-01-21T11:23:15Z',
    tea: { id, name: 'Spring', type: 2, type_name: 'Green', archived_at: null },
  }));
  const items = ids.map((id) => {
    const state = 'tastings/' + id + '/state/';
    const restore = {
      ...post(state, 'restore'),
      method: 'PATCH',
      values: { state: 'active' },
      requires: ['csrf', 'if-match'],
      validator: '"row-' + id + '"',
    };
    return [id, { _links: { state: href(state) }, _actions: { restore } }];
  });
  const path = 'trash/?cursor=' + encodeURIComponent(continuation ?? '');
  return reply(
    {
      data: { results, next },
      _items: Object.fromEntries(items),
      _links: { self: href('trash/'), ...(continuation && { next: href(path) }) },
      _actions: { purge: post(purge, 'purge') },
    },
    continuation ? { Link: '<' + base + path + '>; rel="next"' } : {},
  );
}

test('restore uses the proof of the selected row on its own observed page', async () => {
  request.mockResolvedValueOnce(trash([7], 'next item')).mockResolvedValueOnce(trash([11]));
  request.mockResolvedValueOnce(
    reply(
      {
        data: { state: 'active' },
        _links: { self: href('tastings/11/state/'), review: href('tastings/11/') },
        _actions: {
          'move-to-trash': {
            ...post('tastings/11/state/', 'move-to-trash'),
            method: 'PATCH',
            values: { state: 'trashed' },
            requires: ['csrf', 'if-match'],
            validator: 'self',
          },
        },
      },
      { ETag: '"active"' },
    ),
  );
  const rows = await loadTrash(current);
  expect(request.mock.calls[1][0]).toBe(base + 'trash/?cursor=next%20item');
  await restoreTasting(rows[1].id, rows[1].from);
  expect(request).toHaveBeenLastCalledWith(
    base + 'tastings/11/state/',
    expect.objectContaining({
      method: 'PATCH',
      body: '{"state":"active"}',
      headers: expect.objectContaining({
        'If-Match': '"row-11"',
        'X-CSRFToken': 'proof',
        Accept: media,
      }),
    }),
  );
  await expect(restoreTasting(rows[0].id, rows[1].from)).rejects.toThrow();
  expect(request).toHaveBeenCalledTimes(3);
});

test('a remaining cursor without a server continuation cannot authorize partial purge', async () => {
  request.mockResolvedValueOnce(trash([7], 'next item', 'trash/purges/', null));
  await expect(loadTrash(current)).rejects.toThrow();
  expect(request).toHaveBeenCalledExactlyOnceWith(
    base + 'trash/',
    expect.objectContaining({ method: 'GET' }),
  );
});

test('rejects partial, obsolete or inconsistent trash before a confirmation', async () => {
  request.mockResolvedValueOnce(trash([1], 'next')).mockRejectedValueOnce(Error('lost'));
  await expect(loadTrash(current)).rejects.toThrow();
  request.mockResolvedValueOnce(trash([1], 'next'));
  await expect(loadTrash(() => false)).rejects.toThrow('Obsolete request');
  request
    .mockResolvedValueOnce(trash([1], 'next'))
    .mockResolvedValueOnce(trash([2], null, 'other/'));
  await expect(loadTrash(current)).rejects.toThrow();
  expect(request.mock.calls.map(([, init]) => init?.method)).toEqual(Array(5).fill('GET'));
});

test('freezes the full confirmation before bounded writes and stops on a lost response', async () => {
  const ids = Array.from({ length: 201 }, (_, i) => i + 1);
  request
    .mockResolvedValueOnce(trash(ids.slice(0, 100), 'b'))
    .mockResolvedValueOnce(trash(ids.slice(100, 200), 'c'))
    .mockResolvedValueOnce(trash([201]));
  const rows = await loadTrash(current);
  const confirmed = confirmPurge(rows);
  expect(Object.isFrozen(confirmed.entries)).toBe(true);
  expect(Object.isFrozen(confirmed.entries[100])).toBe(true);
  rows.splice(100);
  request
    .mockClear()
    .mockResolvedValueOnce(new Response(null, { status: 204 }))
    .mockRejectedValueOnce(Error('lost'));
  await expect(purgeTrash(confirmed.entries, current, confirmed.from)).rejects.toThrow();
  expect(request).toHaveBeenCalledTimes(2);

  for (const [index, batch] of [ids.slice(0, 100), ids.slice(100, 200)].entries()) {
    const entry_versions = Object.fromEntries(batch.map((id) => [id, version(id)]));
    expect(request).toHaveBeenNthCalledWith(
      index + 1,
      base + 'trash/purges/',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ ids: batch, entry_versions }),
      }),
    );
  }
});

test('a session invalidated during a batch prevents subsequent writes', async () => {
  const ids = Array.from({ length: 100 }, (_, i) => i + 1);
  request.mockResolvedValueOnce(trash(ids, 'b')).mockResolvedValueOnce(trash([101]));
  const confirmed = confirmPurge(await loadTrash(current));
  request.mockClear().mockImplementationOnce(async () => {
    resetDiscovery();
    return new Response(null, { status: 204 });
  });
  await expect(purgeTrash(confirmed.entries, current, confirmed.from)).rejects.toThrow();
  expect(request).toHaveBeenCalledOnce();
});

test('an account change discards observed restore and confirmed purge permissions', async () => {
  request.mockResolvedValueOnce(trash([7]));
  const rows = await loadTrash(current);
  const confirmed = confirmPurge(rows);
  await member(version(2));
  request.mockClear();
  await expect(restoreTasting(7, rows[0].from)).rejects.toThrow();
  await expect(purgeTrash(confirmed.entries, current, confirmed.from)).rejects.toThrow();
  expect(request).not.toHaveBeenCalled();
});
