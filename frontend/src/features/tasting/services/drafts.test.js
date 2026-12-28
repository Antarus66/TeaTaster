import { afterEach, expect, test, vi } from 'vitest';

import { groups } from '@/features/tasting/models/infusions/groups';

import {
  claim,
  clearOrdinary,
  compareAndSwap,
  fresh,
  key,
  lifetime,
  load,
  locked,
  preference,
  replace,
  signOutSnapshot,
  Stale,
  write,
} from '@/features/tasting/services/drafts';
import { setIntensity, toggle, withPicks } from '@/features/tasting/models/selections';

const wheel = {
  id: 1,
  revision: 1,
  root: { children: [{ id: 'a', kind: 'leaf', en: 'Tea', ua: 'Чай' }] },
};

const draft = fresh('guest', wheel, new Date().toISOString());

test('upgrades unscored drafts without altering a pending request', () => {
  for (const schema of [1, 2]) {
    const pending = { groups: [{ picks: ['a'] }] };
    write({
      schema,
      slots: { guest: [{ ...draft, picks: schema === 1 ? ['a'] : { a: [] }, pending }] },
    });
    const restored = load();
    expect(restored.schema).toBe(4);
    expect(restored.slots.guest[0]).toEqual({ ...draft, picks: { a: [] }, pending });
    expect(JSON.parse(localStorage.getItem(key)).schema).toBe(schema);
  }
});

test('a pending request with strengths stays locked and exactly replayable', () => {
  const pending = { draft_id: draft.id, groups: [{ picks: ['a'], intensities: { a: 3 } }] };
  const saved = { ...setIntensity(draft, 'a', 3), pending };
  write({ schema: 3, slots: { guest: [saved] } });
  const restored = load().slots.guest[0];
  expect(setIntensity(restored, 'a', 2)).toBe(restored);
  expect(toggle(restored, 'a')).toBe(restored);
  expect(JSON.stringify(restored.pending)).toBe(JSON.stringify(pending));
  expect(setIntensity({ ...restored, pending: undefined }, 'a', 4).intensities[0].a).toBe(4);
});

test('only recovery drops a retired cached offer without changing pinned slots or retry data', () => {
  const valid = { id: 1, key: 'room', name: 'Tea Room', style: 'classic', artwork_version: 1 };
  const retired = { ...valid, id: 2, key: 'cloudy-mountains', name: 'Custom' };
  const pending = { draft_id: draft.id, wheel: 1, groups: [{ picks: ['a'] }] };
  const saved = { ...draft, picks: { a: [] }, pending };
  const member = { ...draft, owner: 'member', id: 'other' };
  const withOffer = (offer) => ({
    ...saved,
    wheel: { ...wheel, alternatives: [valid, offer] },
  });
  const slots = { guest: [withOffer(retired)], member: [member] };
  write({ schema: 4, slots });
  const original = localStorage.getItem(key);
  const expected = {
    guest: [{ ...saved, wheel: { ...wheel, alternatives: [valid] } }],
    member: [member],
  };
  expect(load().slots).toEqual(expected);
  expect(localStorage.getItem(key)).toBe(original);
  expect(load(true).slots).toEqual(expected);
  const recovered = JSON.parse(localStorage.getItem(key));
  expect(recovered.slots).toEqual(expected);
  expect(JSON.stringify(recovered.slots.guest[0].pending)).toBe(JSON.stringify(pending));

  for (const invalid of [
    withOffer({ ...retired, id: wheel.id }),
    withOffer({ ...retired, artwork_version: 2 }),
    withOffer({ ...retired, name: '' }),
    { ...saved, wheel: { ...wheel, edition: retired } },
  ]) {
    write({ schema: 4, slots: { guest: [invalid] } });
    const raw = localStorage.getItem(key);
    expect(() => load(true)).toThrow();
    expect(localStorage.getItem(key)).toBe(raw);
  }
});

test.each([
  ['citrus', 5, 'cloudy-mountains'],
  ['cloudy-mountains', 4, 'citrus'],
])('recovers a %s pin without replaying a retired custom offer', (style, revision, retiredKey) => {
  const edition = { key: style, name: style, style, artwork_version: 1 };
  const old = { id: 2, key: retiredKey, name: 'Custom', style: 'shino', artwork_version: 1 };
  const leaf = { ...wheel.root.children[0], cs: 'Čaj' };
  const group = { ...leaf, kind: 'category', id: 'group', children: [leaf] };
  const family = { ...group, id: 'family', children: [group] };
  const pin = { id: 8, revision, edition, root: { children: [family] } };
  const pending = { draft_id: draft.id, wheel: pin.id, groups: [{ picks: ['a'] }] };
  const saved = { ...draft, wheel: pin, picks: { a: [] }, pending };
  const cached = (offer) => ({ ...saved, wheel: { ...pin, alternatives: [offer] } });
  write({ schema: 4, slots: { guest: [cached(old)] } });
  const raw = localStorage.getItem(key);
  expect(load().slots.guest[0]).toEqual(saved);
  expect(localStorage.getItem(key)).toBe(raw);
  expect(load(true).slots.guest[0]).toEqual(saved);
  const restored = JSON.parse(localStorage.getItem(key)).slots.guest[0];
  expect(restored.wheel).toEqual(pin);
  expect(JSON.stringify(restored.pending)).toBe(JSON.stringify(pending));

  write({ schema: 4, slots: { guest: [cached({ ...old, key: style })] } });
  expect(() => load(true)).toThrow();
});

test('validates visible and hidden strengths against the draft wheel', () => {
  const inner = { ...wheel.root.children[0], id: 'sweet' };
  const pinned = {
    ...wheel,
    root: {
      children: [
        ...wheel.root.children,
        {
          kind: 'category',
          ring: 'taste',
          id: 'taste',
          en: 'Taste',
          ua: 'Смак',
          children: [inner],
        },
      ],
    },
  };

  const d = {
    ...draft,
    wheel: pinned,
    picks: { a: [1, 5], sweet: [1] },
    intensities: { 0: { a: 3 }, 1: { a: 4 }, 5: { a: 1 } },
  };
  write({ schema: 3, slots: { guest: [d] } });
  expect(load().slots.guest[0]).toEqual(d);

  for (const intensities of [
    null,
    [],
    { 1: [] },
    { '01': { a: 1 } },
    { 2: { a: 1 } },
    { 1: { b: 1 } },
    { 1: { sweet: 2 } },
    ...[0, 6, 2.1, true, null, '2'].map((a) => ({ 1: { a } })),
  ]) {
    write({ schema: 3, slots: { guest: [{ ...d, intensities }] } });
    expect(load).toThrow();
  }
});

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

test('plain snapshot round trip and quota failure', () => {
  const store = load();
  store.slots.guest = [draft];
  write(store);
  expect(load().slots.guest[0]).toEqual(draft);
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw Error('quota');
  });
  expect(() => write({ ...store, slots: {} })).toThrow();
  expect(load()).toEqual(store);
});

test('preserves unreadable or newer records', () => {
  for (const bad of ['{', '{"schema":999}', '{"schema":1,"slots":{"guest":[{}]}}']) {
    localStorage.setItem(key, bad);
    expect(load).toThrow();
    expect(localStorage.getItem(key)).toBe(bad);
  }

  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw Error('denied');
  });
  expect(load).toThrow();
});

test('stale tab cannot edit or replace newer work', () => {
  const edit = { ...draft, revision: 2, picks: { a: [] } };
  compareAndSwap(load(), 'guest', [], [draft]);
  const other = load().slots.guest;
  compareAndSwap(load(), 'guest', [draft], [edit]);
  expect(() => compareAndSwap(load(), 'guest', other, [])).toThrow(Stale);
  expect(() => compareAndSwap(load(), 'guest', other, [draft])).toThrow(Stale);
  expect(load().slots.guest).toEqual([edit]);
});

test('quota, stale writes and claim preserve the same pick and its strength', () => {
  const live = setIntensity(draft, 'a', 5);
  const writeFail = vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
    throw Error('quota');
  });
  expect(() => compareAndSwap(load(), 'guest', [], [live])).toThrow('quota');
  writeFail.mockRestore();
  expect(live.picks).toEqual({ a: [] });
  expect(live.intensities).toEqual({ 0: { a: 5 } });
  compareAndSwap(load(), 'guest', [], [live]);
  const newer = { ...setIntensity(live, 'a', 3), revision: 2 };
  compareAndSwap(load(), 'guest', [live], [newer]);
  expect(() => compareAndSwap(load(), 'guest', [live], [draft])).toThrow(Stale);
  const account = fresh('member', wheel, draft.started);
  compareAndSwap(load(), 'member', [], [account]);
  const [existing, transferred] = claim(load(), 'member');
  expect(existing.intensities).toBeUndefined();
  expect(transferred).toMatchObject({
    owner: 'member',
    picks: { a: [] },
    intensities: { 0: { a: 3 } },
  });
  expect(claim(load(), 'guest')).toEqual([]);
  expect(fresh('member', wheel, draft.started).intensities).toBeUndefined();
});

test('only explicit edits assign strengths and resets never remove a pick', () => {
  expect(setIntensity(draft, 'a', undefined)).toBe(draft);
  const d = toggle(draft, 'a');
  expect(d.intensities).toBeUndefined();
  const session = setIntensity(d, 'a', 3);
  const assigned = withPicks({ ...session, tracking: true }, { a: [1] });
  expect(assigned.intensities).toEqual({ 0: { a: 3 } });
  const first = setIntensity(assigned, 'a', 4);
  const both = setIntensity({ ...first, current: 2 }, 'a', 2);
  expect(both.intensities).toEqual({ 0: { a: 3 }, 1: { a: 4 }, 2: { a: 2 } });
  expect(both.picks.a).toEqual([1, 2]);
  expect(setIntensity(both, 'a', 2)).toBe(both);
  const cleared = setIntensity(both, 'a');
  expect(cleared.intensities).toEqual({ 0: { a: 3 }, 1: { a: 4 } });
  expect(cleared.picks).toEqual(both.picks);
  const once = toggle(both, 'a', 1);
  expect(toggle(once, 'a', 1).intensities).toEqual({ 0: { a: 3 }, 2: { a: 2 } });
  expect(toggle(once, 'a').intensities).toEqual({});
  expect(toggle({ ...both, tracking: false }, 'a').intensities).toEqual({});
  expect(setIntensity(both, 'missing', 3)).toBe(both);
});

test('upgrade, repeat, disable, restore and remove', () => {
  write({ schema: 1, slots: { guest: [{ ...draft, picks: ['a'] }] } });
  const old = load().slots.guest[0];
  expect(old.tracking).toBe(false);
  expect(old.picks.a).toEqual([]);
  const both = toggle(toggle({ ...old, tracking: true }, 'a'), 'a', 3);
  expect(both.picks.a).toEqual([1, 3]);
  const off = { ...both, tracking: false };
  expect(toggle(off, 'a').picks).toEqual({});
  const once = toggle({ ...off, tracking: true }, 'a', 3);
  expect(once.picks.a).toEqual([1]);
  expect(toggle(once, 'a').picks).toEqual({});
});

test('localized grouping and stable occurrences', () => {
  const nodes = [
    { id: 'a', label: (l) => (l === 'ua' ? 'Яблуко' : 'Apple') },
    { id: 'b', label: (l) => (l === 'ua' ? 'Бузок' : 'Lilac') },
  ];
  const d = { tracking: true, picks: { a: [3, 1], b: [1] } };
  expect(groups(d, nodes, 'en').map((g) => g.items)).toEqual([nodes, [nodes[0]]]);
  expect(groups(d, nodes, 'ua')[0].items).toEqual([...nodes].reverse());
  expect(groups(toggle(d, 'a', 1), nodes, 'ua').map((g) => g.items)).toEqual([
    [nodes[1]],
    [nodes[0]],
  ]);
});

function storageClock() {
  vi.spyOn(Date, 'now').mockReturnValue(10000000000);
  vi.stubGlobal('navigator', { locks: { request: (_, work) => Promise.resolve().then(work) } });
}

afterEach(() => vi.unstubAllGlobals());

test('migration grants one recovery window, reading does not renew, expiry rejects a stale writer', async () => {
  storageClock();
  const old = { ...draft, editedAt: undefined, started: '2000-01-01T00:00:00Z' };
  write({ schema: 3, slots: { guest: [old] } });
  const read = () => locked((store) => store.slots.guest);
  const original = await read();
  const now = Date.now();
  expect(original[0].editedAt).toBe(now);
  Date.now.mockReturnValue(now + lifetime - 1);
  expect(await read()).toEqual(original);
  Date.now.mockReturnValue(now + lifetime);
  expect(await read()).toEqual([]);
  expect(load().slots.guest).toEqual([]);
  await expect(replace('guest', original, [draft])).rejects.toThrow(Stale);
});

test('only a persisted edit renews offline recovery, removal respects newer revisions', async () => {
  storageClock();
  const current = fresh('guest', wheel, draft.started);
  await replace('guest', [], [current]);
  const next = { ...current, notes: 'Offline', revision: 2 };
  Date.now.mockReturnValue(Date.now() + 100);
  vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
    throw Error('quota');
  });
  await expect(replace('guest', [current], [next])).rejects.toThrow('quota');
  expect(load().slots.guest[0].editedAt).toBe(current.editedAt);
  await replace('guest', [current], [next]);
  expect(load().slots.guest[0].editedAt).toBe(Date.now());
  await expect(clearOrdinary('guest', [current])).rejects.toThrow(Stale);
  await clearOrdinary('guest', [next]);
  await expect(replace('guest', [next], [current])).rejects.toThrow(Stale);
});

test('account preference, retryable failed cleanup and pending submission isolation', async () => {
  storageClock();
  const member = fresh('member', wheel, draft.started);
  const pending = { ...fresh('member', wheel, draft.started), pending: { notes: 'locked' } };
  const guest = fresh('guest', wheel, draft.started);
  write({ schema: 4, slots: { member: [member, pending], guest: [guest] } });
  expect(await signOutSnapshot('member')).toEqual([]);
  await preference('member', true);
  expect(await preference('other')).toBe(false);
  const list = await signOutSnapshot('member');
  vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
    throw Error('blocked');
  });
  await expect(clearOrdinary('member', list)).rejects.toThrow('blocked');
  expect(load().slots.member).toEqual(list);
  expect(await clearOrdinary('member', list)).toEqual([pending]);
  expect(load().slots.guest).toEqual([guest]);
  Date.now.mockReturnValue(Date.now() + lifetime);
  expect(await signOutSnapshot('member')).toEqual([pending]);
});

test('draft recovery accepts infusion 20 and preserves invalid records without writing', () => {
  const tracked = { ...draft, tracking: true, current: 20, picks: { a: [20] } };
  write({ schema: 4, slots: { guest: [tracked] } });
  expect(load(true).slots.guest[0]).toEqual(tracked);

  for (const invalid of [0, -1, 21, 1.5, '2']) {
    for (const fields of [{ current: invalid }, { picks: { a: [invalid] } }]) {
      write({ schema: 3, slots: { guest: [{ ...tracked, ...fields }] } });
      const original = localStorage.getItem(key);
      expect(() => load(true)).toThrow('Invalid draft');
      expect(localStorage.getItem(key)).toBe(original);
    }
  }
});
