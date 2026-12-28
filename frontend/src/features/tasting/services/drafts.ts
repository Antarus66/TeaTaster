import { isInfusionNumber } from '@/shared/models/tasting';
import type { Draft } from '@/features/tasting/models/draft';
import { isRetiredOffer, validateWheel } from '@/shared/models/wheel';
import type { Wheel } from '@/shared/types/wheel';

export const key = 'tea.drafts';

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

function validStrengths(draft: Draft, outer: Set<string>) {
  const map = draft.intensities;

  if (map === undefined) return true;

  if (!map || typeof map !== 'object' || Array.isArray(map)) return false;

  return Object.entries(map).every(([key, group]) => {
    const n = Number(key);

    if (String(n) !== key || (n !== 0 && !isInfusionNumber(n))) return false;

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

// Upgrade in memory. Only the recovery path may persist a migration.
function upgradeDraft(draft: Draft, schema: number, now: number) {
  if (schema === 1 && Array.isArray(draft.picks)) {
    draft.picks = Object.fromEntries(draft.picks.map((id) => [id, []]));
    draft.tracking = false;
    draft.current = 1;
  }

  if (schema < 4) draft.editedAt ??= now;

  if (!Number.isSafeInteger(draft.editedAt)) throw Error('Invalid edit time');

  const { wheel } = draft;

  if (wheel.revision >= 4 || !Array.isArray(wheel.alternatives)) return false;

  const offers = wheel.alternatives.filter(
    (option) => !isRetiredOffer(option) || option.id === wheel.id,
  );

  if (offers.length === wheel.alternatives.length) return false;

  if (offers.length) wheel.alternatives = offers;
  else delete wheel.alternatives;

  return true;
}

function validateDraft(draft: Draft, owner: string) {
  const outer = new Set<string>();
  const leaves = validateWheel(draft.wheel, true, outer);

  if (
    !draft.id ||
    !Number.isInteger(draft.revision) ||
    owner !== draft.owner ||
    !Number.isFinite(Date.parse(draft.started)) ||
    typeof draft.tracking !== 'boolean' ||
    !isInfusionNumber(draft.current) ||
    Array.isArray(draft.picks) ||
    typeof draft.picks !== 'object' ||
    Object.entries(draft.picks).some(
      ([id, nums]) =>
        !leaves.has(id) ||
        !Array.isArray(nums) ||
        nums.some((n) => !isInfusionNumber(n)) ||
        (draft.tracking && !nums.length) ||
        new Set(nums).size !== nums.length,
    ) ||
    !validStrengths(draft, outer)
  ) {
    throw Error('Invalid draft');
  }
}

export function load(recover = false): Store {
  const raw = localStorage.getItem(key);

  if (raw === null) return { schema: 4, slots: {} };

  const store: Store = JSON.parse(raw);

  if (
    ![1, 2, 3, 4].includes(store.schema) ||
    (store.clearOnExit !== undefined &&
      (!store.clearOnExit ||
        typeof store.clearOnExit !== 'object' ||
        Array.isArray(store.clearOnExit) ||
        Object.values(store.clearOnExit).some((v) => typeof v !== 'boolean'))) ||
    !store.slots ||
    Array.isArray(store.slots) ||
    typeof store.slots !== 'object'
  ) {
    throw Error('Unsupported drafts');
  }

  const now = Date.now();
  let changed = store.schema !== 4;

  for (const [owner, list] of Object.entries(store.slots)) {
    if (!Array.isArray(list)) throw Error('Invalid draft list');

    for (const d of list) {
      if (upgradeDraft(d, store.schema, now)) changed = true;

      validateDraft(d, owner);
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

export function replace(
  owner: string,
  expected: Draft[],
  next: Draft[],
  stillCurrent?: () => boolean,
) {
  return locked((store) => {
    if (stillCurrent && !stillCurrent()) return false;

    const persisted = next.map((draft) => {
      const original = expected.find((d) => d.id === draft.id && d.revision === draft.revision);
      return original ? draft : { ...draft, editedAt: Date.now() };
    });
    compareAndSwap(store, owner, expected, persisted);
    return true;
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
  return locked((store) => (store.clearOnExit?.[owner] === true ? store.slots[owner] || [] : []));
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

export const draftCleanup = { beforeLogout: signOutSnapshot, afterLogout: clearOrdinary };
