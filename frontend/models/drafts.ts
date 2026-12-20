import type { Details } from '../components/TeaForm';
import { Wheel, RawAroma } from './aroma/RawAromaTree';
export const key = 'tea.drafts';
export type Draft = import('../components/Metadata').Metadata & {
  pending?: ReturnType<typeof import('../components/Metadata').submission>;
  tea?: number;
  inline?: Details;
  id: string;
  owner: string;
  started: string;
  wheel: Wheel;
  picks: Record<string, number[]>;
  tracking: boolean;
  current: number;
  revision: number;
};
export type Store = { schema: number; slots: Record<string, Draft[]> };
export function fresh(owner: string, wheel: Wheel, started: string): Draft {
  return {
    id: crypto.randomUUID(),
    owner,
    started,
    wheel,
    picks: {},
    tracking: false,
    current: 1,
    revision: 1,
  };
}
export function validateWheel(wheel: Omit<Wheel, 'id'>, requireId = false) {
  const leaves = new Set<string>(),
    ids = new Set<string>();
  function check(items: RawAroma[]) {
    if (!Array.isArray(items)) throw Error('Missing tree');
    for (const n of items) {
      if (!n.id || ids.has(n.id) || !n.en || !n.ua) throw Error('Invalid wheel');
      ids.add(n.id);
      if (n.kind === 'category') check(n.children!);
      else if (n.kind === 'leaf') leaves.add(n.id);
      else throw Error('Unknown node');
    }
  }
  if ((requireId && !('id' in wheel && wheel.id)) || ![1, 2].includes(wheel.revision))
    throw Error('Unsupported wheel');
  check(wheel.root.children);
  return leaves;
}
export function load(): Store {
  const raw = localStorage.getItem(key);
  if (raw === null) return { schema: 2, slots: {} };
  const store: Store = JSON.parse(raw);
  if (
    ![1, 2].includes(store.schema) ||
    !store.slots ||
    Array.isArray(store.slots) ||
    typeof store.slots !== 'object'
  )
    throw Error('Unsupported drafts');
  for (const [owner, list] of Object.entries(store.slots)) {
    if (!Array.isArray(list)) throw Error('Invalid draft list');
    for (const d of list) {
      if (store.schema === 1 && Array.isArray(d.picks)) {
        d.picks = Object.fromEntries(d.picks.map((id) => [id, []]));
        d.tracking = false;
        d.current = 1;
      }
      const leaves = validateWheel(d.wheel, true);
      if (
        !d.id ||
        !Number.isInteger(d.revision) ||
        owner !== d.owner ||
        !Number.isFinite(Date.parse(d.started)) ||
        typeof d.tracking !== 'boolean' ||
        !validNumber(d.current) ||
        Array.isArray(d.picks) ||
        typeof d.picks !== 'object' ||
        Object.entries(d.picks).some(
          ([id, nums]) =>
            !leaves.has(id) ||
            !Array.isArray(nums) ||
            nums.some((n) => !validNumber(n)) ||
            (d.tracking && !nums.length) ||
            new Set(nums).size !== nums.length,
        )
      )
        throw Error('Invalid draft');
    }
  }
  store.schema = 2;
  return store;
}
export function write(store: Store) {
  localStorage.setItem(key, JSON.stringify(store));
}

export class Stale extends Error {}
export function locked<T>(operation: (store: Store) => T) {
  return navigator.locks.request(key, () => operation(load()));
}
export function compareAndSwap(store: Store, owner: string, expected: Draft[], next: Draft[]) {
  const records = store.slots[owner] || [];
  if (
    records.length !== expected.length ||
    records.some((d, i) => d.id !== expected[i].id || d.revision !== expected[i].revision)
  ) {
    throw new Stale('Draft changed in another tab');
  }
  store.slots[owner] = next;
  write(store);
}
export function replace(owner: string, expected: Draft[], next: Draft[]) {
  return locked((store) => compareAndSwap(store, owner, expected, next));
}

export function claim(store: Store, owner: string) {
  const guest = store.slots.guest || [];
  const existing = store.slots[owner] || [];
  if (owner === 'guest' || !guest.length) return existing;
  const combined = [...existing, ...guest.map((d) => ({ ...d, owner, revision: d.revision + 1 }))];
  delete store.slots.guest;
  store.slots[owner] = combined;
  write(store);
  return combined;
}

export function validNumber(n: number) {
  return Number.isInteger(n) && n >= 1 && n <= 20;
}
export function toggle(d: Draft, id: string, number = d.current): Draft {
  const picks = { ...d.picks };
  const old = picks[id] || [];
  if (!d.tracking) {
    if (picks[id]) delete picks[id];
    else picks[id] = [];
  } else if (old.includes(number)) {
    picks[id] = old.filter((n) => n !== number);
    if (!picks[id].length) delete picks[id];
  } else picks[id] = [...old, number].sort((a, b) => a - b);
  return { ...d, picks };
}
