import type { Details } from '../components/TeaForm';
import type { Intensity } from '../design-system/contracts';
import { Wheel, RawAroma } from './aroma/RawAromaTree';
export const key = 'tea.drafts';
export type Draft = import('../components/Metadata').Metadata & {
  editedAt?: number;
  pending?: ReturnType<typeof import('../components/Metadata').submission>;
  tea?: number;
  inline?: Details;
  id: string;
  owner: string;
  started: string;
  wheel: Wheel;
  picks: Record<string, number[]>;
  // Schema 3. Zero identifies the untracked session. Strengths themselves are 1–5.
  intensities?: Record<number, Record<string, Intensity>>;
  tracking: boolean;
  current: number;
  revision: number;
};
export type Store = {
  schema: number;
  slots: Record<string, Draft[]>;
  clearOnExit?: Record<string, boolean>;
};
export const lifetime = 30 * 24 * 60 * 60 * 1000;
export function fresh(owner: string, wheel: Wheel, started: string): Draft {
  return {
    id: crypto.randomUUID(),
    owner,
    started,
    editedAt: Date.now(),
    wheel,
    picks: {},
    tracking: false,
    current: 1,
    revision: 1,
  };
}
export function validateWheel(wheel: Omit<Wheel, 'id'>, requireId = false, outer?: Set<string>) {
  const leaves = new Set<string>(),
    ids = new Set<string>();
  function check(items: RawAroma[], eligible = true) {
    if (!Array.isArray(items)) throw Error('Missing tree');
    for (const n of items) {
      if (!n.id || ids.has(n.id) || !n.en || !n.ua) throw Error('Invalid wheel');
      ids.add(n.id);
      if (n.kind === 'category') check(n.children!, eligible && !n.ring);
      else if (n.kind === 'leaf') {
        leaves.add(n.id);
        if (eligible) outer?.add(n.id);
      } else throw Error('Unknown node');
    }
  }
  if ((requireId && !('id' in wheel && wheel.id)) || ![1, 2].includes(wheel.revision))
    throw Error('Unsupported wheel');
  check(wheel.root.children);
  return leaves;
}
function validStrengths(draft: Draft, outer: Set<string>) {
  const map = draft.intensities;
  if (map === undefined) return true;
  if (!map || typeof map !== 'object' || Array.isArray(map)) return false;
  return Object.entries(map).every(([key, group]) => {
    const n = Number(key);
    if (String(n) !== key || (n !== 0 && !validNumber(n))) return false;
    if (!group || typeof group !== 'object' || Array.isArray(group)) return false;
    return Object.entries(group).every(
      ([id, value]) =>
        outer.has(id) &&
        Object.hasOwn(draft.picks, id) &&
        (!n || draft.picks[id].includes(n)) &&
        Number.isInteger(value) &&
        value >= 1 &&
        value <= 5,
    );
  });
}
export function load(recover = false): Store {
  const raw = localStorage.getItem(key);
  if (raw === null) return { schema: 4, slots: {} };
  const store: Store = JSON.parse(raw);
  if (
    ![1, 2, 3, 4].includes(store.schema) ||
    (store.clearOnExit !== undefined && (!store.clearOnExit ||
      typeof store.clearOnExit !== 'object' || Array.isArray(store.clearOnExit) ||
      Object.values(store.clearOnExit).some((v) => typeof v !== 'boolean'))) ||
    !store.slots ||
    Array.isArray(store.slots) ||
    typeof store.slots !== 'object'
  )
    throw Error('Unsupported drafts');
  const now = Date.now();
  let changed = store.schema !== 4;
  for (const [owner, list] of Object.entries(store.slots)) {
    if (!Array.isArray(list)) throw Error('Invalid draft list');
    for (const d of list) {
      if (store.schema === 1 && Array.isArray(d.picks)) {
        d.picks = Object.fromEntries(d.picks.map((id) => [id, []]));
        d.tracking = false;
        d.current = 1;
      }
      if (store.schema < 4) d.editedAt ??= now;
      if (!Number.isSafeInteger(d.editedAt)) throw Error('Invalid edit time');
      const outer = new Set<string>();
      const leaves = validateWheel(d.wheel, true, outer);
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
        ) ||
        !validStrengths(d, outer)
      )
        throw Error('Invalid draft');
    }
    if (recover) {
      const current = list.filter((d) => d.pending || now - d.editedAt! < lifetime);
      if (current.length !== list.length) {
        changed = true;
        store.slots[owner] = current;
      }
    }
  }
  store.schema = 4;
  if (recover && changed) write(store);
  return store;
}
export function write(store: Store) {
  localStorage.setItem(key, JSON.stringify(store));
}

export class Stale extends Error {}
export async function locked<T>(operation: (store: Store) => T) {
  return navigator.locks.request(key, () => operation(load(true)));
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
  return locked((store) => {
    const persisted = next.map((draft) => {
      const original = expected.find((d) => d.id === draft.id && d.revision === draft.revision);
      return original ? draft : { ...draft, editedAt: Date.now() };
    });
    compareAndSwap(store, owner, expected, persisted);
  });
}

export function preference(owner: string, value?: boolean) {
  return locked((store) => {
    if (owner === 'guest') return false;
    if (value !== undefined) {
      (store.clearOnExit ??= {})[owner] = value;
      write(store);
    }
    return store.clearOnExit?.[owner] === true;
  });
}

// Keep the revision check inside the lock. A stale confirmation must never
// erase a more recent edit, even if it is another revision of the same draft.
export function clearOrdinary(owner: string, expected: Draft[]) {
  return locked((store) => {
    const retained = expected.filter((d) => d.pending);
    compareAndSwap(store, owner, expected, retained);
    return retained;
  });
}

export function signOutSnapshot(owner: string) {
  return locked((store) => store.clearOnExit?.[owner] === true ? store.slots[owner] || [] : []);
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
  if (d.pending) return d;
  const picks = { ...d.picks };
  const old = picks[id] || [];
  if (!d.tracking) {
    if (picks[id]) delete picks[id];
    else picks[id] = [];
  } else if (old.includes(number)) {
    picks[id] = old.filter((n) => n !== number);
    if (!picks[id].length) delete picks[id];
  } else picks[id] = [...old, number].sort((a, b) => a - b);
  return withPicks(d, picks);
}

// Preserve session strengths while numbered assignments are hidden, and vice versa.
export function withPicks(d: Draft, picks: Draft['picks']): Draft {
  if (!d.intensities) return { ...d, picks };
  const intensities: NonNullable<Draft['intensities']> = {};
  for (const [key, values] of Object.entries(d.intensities)) {
    const n = Number(key);
    for (const [id, value] of Object.entries(values)) {
      if (picks[id] && (!n || picks[id].includes(n))) (intensities[n] ??= {})[id] = value;
    }
  }
  return { ...d, picks, intensities };
}

export function setIntensity(d: Draft, id: string, value?: Intensity): Draft {
  if (d.pending) return d;
  const n = d.tracking ? d.current : 0;
  if (value === d.intensities?.[n]?.[id]) return d;
  const outer = new Set<string>();
  validateWheel(d.wheel, true, outer);
  if (!outer.has(id)) return d;
  const selected = n ? d.picks[id]?.includes(n) : !!d.picks[id];
  const next = selected ? d : toggle(d, id);
  const intensities = { ...next.intensities };
  const group = { ...intensities[n] };
  if (value) group[id] = value;
  else delete group[id];
  if (Object.keys(group).length) intensities[n] = group;
  else delete intensities[n];
  return { ...next, intensities };
}
