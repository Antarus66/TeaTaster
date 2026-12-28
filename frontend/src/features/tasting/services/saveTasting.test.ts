import { afterEach, expect, test, vi } from 'vitest';

import { api, resetDiscovery } from '@/shared/http';
import { ContractError, observeContracts } from '@/shared/http/validation/dispatch';
import { href, media, session } from '@/features/tasting/fixtures/navigation';
import { key, load, write } from '@/features/tasting/services/drafts';

import { submission, type Draft } from '@/features/tasting/models/draft';

import { saveTasting } from '@/features/tasting/services/saveTasting';

const draft: Draft = {
  owner: 'owner',
  id: 'local',
  revision: 4,
  tea: 12,
  started: '2026-03-01T10:00:00Z',
  tracking: true,
  picks: { jasmine: [1] },
  current: 1,
  wheel: { id: 3, revision: 2, published: '2026-01-01', root: { color: '', children: [] } },
};

const pending = submission(draft);

function receipt(draftId: string, id: number | string, status: number) {
  return Response.json(
    {
      data: { draft_id: draftId, id },
      _links: status === 201 ? { review: href('tastings/8/') } : {},
      _actions: {},
    },
    { status, headers: { 'Content-Type': media } },
  );
}

function operations(current = draft) {
  return {
    request: vi.fn().mockResolvedValueOnce({ user: { id: 'owner' } }),
    edit: vi.fn(async (change: (value: Draft) => Draft) => change(current) !== current),
    refresh: vi.fn(),
    acknowledge: vi.fn(),
  };
}

test('invalid new input stays editable without writing a pending payload or contacting the server', async () => {
  const request = vi.fn<typeof fetch>();
  vi.stubGlobal('fetch', request);
  const source: Draft = {
    ...draft,
    id: 'a4d912da-645f-4464-90f4-4a2d5a4ce300',
    picks: { '1187b1ea-5453-42e5-b19c-0f54857cf029': [1] },
  };

  for (const invalid of [
    { ...source, tea: undefined, inline: undefined },
    { ...source, tea: undefined, inline: { name: '  ', type: '5', producer: '', year: '' } },
    { ...source, notes: 'x'.repeat(20001) },
  ]) {
    const beforeSave = vi.fn(() => 'review' as const);
    const actions = { ...operations(invalid), request: api, beforeSave };
    expect(await saveTasting(invalid, actions)).toBe('invalid');
    expect(beforeSave).not.toHaveBeenCalled();
    expect(actions.edit).not.toHaveBeenCalled();
    expect(actions.acknowledge).not.toHaveBeenCalled();
  }

  expect(request).not.toHaveBeenCalled();
});

test('a later revision cannot acquire the pending payload or post an old selection', async () => {
  const actions = operations({ ...draft, revision: 5 });
  expect(await saveTasting(draft, actions)).toBe('changed');
  expect(actions.request).not.toHaveBeenCalled();
  expect(actions.acknowledge).not.toHaveBeenCalled();
});

test('retry uses the persisted payload and only acknowledges its own receipt', async () => {
  const actions = operations();
  const locked = { ...draft, pending };
  actions.request.mockResolvedValueOnce({ draft_id: 'another', id: 7 });
  await expect(saveTasting(locked, actions)).rejects.toThrow('Unexpected receipt');
  expect(actions.edit).not.toHaveBeenCalled();
  expect(actions.acknowledge).not.toHaveBeenCalled();
  actions.request
    .mockResolvedValueOnce({ user: { id: 'owner' } })
    .mockResolvedValueOnce({ draft_id: 'local', id: 8 });
  expect(await saveTasting(locked, actions)).toBe('saved');
  expect(actions.request.mock.calls[1][1]).toBe(pending);
  expect(actions.request.mock.calls[3][1]).toBe(pending);
  expect(actions.request.mock.calls[3]).toEqual(['tastings/', pending, 'POST', { version: 'v2' }]);
  expect(actions.acknowledge).toHaveBeenCalledExactlyOnceWith('local', 4, 8);
});

test('a different account cannot finish a pending save', async () => {
  const actions = operations();
  actions.request.mockReset().mockResolvedValueOnce({ user: { id: 'other' } });
  await expect(saveTasting({ ...draft, pending }, actions)).rejects.toThrow('Sign in again');
  expect(actions.request).toHaveBeenCalledExactlyOnceWith('session/');
  expect(actions.refresh).toHaveBeenCalledOnce();
  expect(actions.acknowledge).not.toHaveBeenCalled();
});

test('an unsafe or invalid receipt cannot clear a pending revision', async () => {
  for (const id of [-1, 0, '8', Number.MAX_SAFE_INTEGER + 1]) {
    const actions = operations();
    actions.request.mockResolvedValueOnce({ draft_id: draft.id, id });
    await expect(saveTasting({ ...draft, pending }, actions)).rejects.toThrow('Unexpected receipt');
    expect(actions.acknowledge).not.toHaveBeenCalled();
  }
});

test('a changed replay preserves local work and an exact purged receipt acknowledges once', async () => {
  const owner = '23acdd77-5a8d-4c28-92cb-1256585286b9';
  const id = 'a4d912da-645f-4464-90f4-4a2d5a4ce300';
  const source = { ...draft, owner, id, picks: { '1187b1ea-5453-42e5-b19c-0f54857cf029': [1] } };
  const original = submission(source);
  const changed = { ...original, notes: 'Changed' };
  const transport = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(session(owner))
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
    .mockResolvedValueOnce(session(owner))
    .mockResolvedValueOnce(receipt(id, 8, 200));
  vi.stubGlobal('fetch', transport);
  const actions = { ...operations(), request: api };
  const locked = { ...source, pending: changed };
  const before = structuredClone(locked);
  await expect(saveTasting(locked, actions)).rejects.toMatchObject({ status: 409 });
  expect(locked).toEqual(before);
  expect(actions.acknowledge).not.toHaveBeenCalled();
  expect(transport).toHaveBeenCalledTimes(2);
  expect(await saveTasting({ ...source, pending: original }, actions)).toBe('saved');
  expect(transport.mock.calls.map(([url, options]) => [url, options?.body])).toEqual([
    ['/api/v2/session/', undefined],
    ['/api/v2/tastings/', JSON.stringify(changed)],
    ['/api/v2/session/', undefined],
    ['/api/v2/tastings/', JSON.stringify(original)],
  ]);
  expect(actions.edit).not.toHaveBeenCalled();
  expect(actions.acknowledge).toHaveBeenCalledExactlyOnceWith(id, 4, 8);
});

afterEach(() => {
  resetDiscovery();
  vi.unstubAllGlobals();
  localStorage.removeItem(key);
});

test('submissions select exactly one tea source and omit hidden readings', () => {
  const inline = { name: ' Jasmine ', type: '5', producer: '', year: '2025' };
  const selected = submission({ ...draft, inline });
  expect(selected).toHaveProperty('tea', 12);
  expect(selected).not.toHaveProperty('inline');
  const created = submission({
    ...draft,
    tracking: false,
    tea: undefined,
    inline,
    intensities: { 0: { jasmine: 2 }, 1: { jasmine: 4 } },
    brewing: { 1: { seconds: 30 } },
  });
  expect(created).not.toHaveProperty('tea');
  expect(created).toHaveProperty('inline', { name: 'Jasmine', type: 5, producer: '', year: 2025 });
  expect(created.groups).toHaveLength(1);
  expect(created.groups[0]).toMatchObject({
    picks: ['jasmine'],
    intensities: { jasmine: 2 },
    seconds: null,
  });
  expect(created.groups[0]).not.toHaveProperty('number');
  expect(() => submission({ ...draft, picks: { jasmine: [] } })).toThrow('Missing assignments');
});

test.each([200, 201])(
  'strict %i receipt validation keeps the pending bytes until a valid retry',
  async (status) => {
    const owner = '9c5fd420-4866-4d35-9b26-67ac13c58fc7';
    const id = '8934db19-540d-4c64-b511-1d93171c2e9b';
    const leaf = '53a5139d-40c4-48b3-aa7a-02415ddda92e';
    const source: Draft = {
      ...draft,
      id,
      owner,
      editedAt: 1,
      picks: { [leaf]: [1] },
      wheel: {
        ...draft.wheel,
        root: {
          color: '',
          children: [{ kind: 'leaf', id: leaf, en: 'Jasmine', ua: 'Жасмин', color: '' }],
        },
      },
    };
    const body = submission(source);
    write({ schema: 4, slots: { [owner]: [{ ...source, pending: body }] } });
    const before = localStorage.getItem(key);
    const transport = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(session(owner))
      .mockResolvedValueOnce(receipt(id, '8', status))
      .mockResolvedValueOnce(session(owner))
      .mockResolvedValueOnce(receipt(id, 8, status));
    vi.stubGlobal('fetch', transport);
    const actions = { ...operations(), request: api };
    const observe = vi.fn();
    const stop = observeContracts(observe);
    try {
      await expect(saveTasting(load(true).slots[owner][0], actions)).rejects.toBeInstanceOf(
        ContractError,
      );
      expect(observe).toHaveBeenLastCalledWith(
        expect.objectContaining({
          status,
          outcome: 'invalid',
          expected: 'integer',
          received: 'string',
        }),
      );
      expect(localStorage.getItem(key)).toBe(before);
      expect(actions.acknowledge).not.toHaveBeenCalled();
      expect(transport).toHaveBeenCalledTimes(2);
      expect(await saveTasting(load(true).slots[owner][0], actions)).toBe('saved');
      expect(observe).toHaveBeenLastCalledWith(
        expect.objectContaining({ status, outcome: 'valid' }),
      );
      expect(actions.edit).not.toHaveBeenCalled();
      expect(actions.acknowledge).toHaveBeenCalledExactlyOnceWith(id, 4, 8);

      for (const i of [1, 3]) {
        expect(transport.mock.calls[i]).toEqual([
          '/api/v2/tastings/',
          expect.objectContaining({ method: 'POST', body: JSON.stringify(body) }),
        ]);
      }
    } finally {
      stop();
    }
  },
);
