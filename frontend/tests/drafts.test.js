import { test, afterEach, expect, vi } from 'vitest';
import { key, load, write, fresh } from '../models/drafts';
const wheel = {
  id: 1,
  revision: 1,
  root: { children: [{ id: 'a', kind: 'leaf', en: 'Tea', ua: 'Чай' }] },
};
const draft = fresh('guest', wheel, new Date().toISOString());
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
import { compareAndSwap, Stale } from '../models/drafts';
test('stale tab cannot edit or replace newer work', () => {
  const edit = { ...draft, revision: 2, picks: { a: [] } };
  compareAndSwap(load(), 'guest', [], [draft]);
  const other = load().slots.guest;
  compareAndSwap(load(), 'guest', [draft], [edit]);
  expect(() => compareAndSwap(load(), 'guest', other, [])).toThrow(Stale);
  expect(() => compareAndSwap(load(), 'guest', other, [draft])).toThrow(Stale);
  expect(load().slots.guest).toEqual([edit]);
});
import { toggle } from '../models/drafts';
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
import { groups } from '../models/groups';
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
