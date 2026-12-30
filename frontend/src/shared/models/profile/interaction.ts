import type { ProfileData, ProfileRoute, ProfileState, Selection } from '@/shared/types/profile';

export type Input = ProfileRoute & { identity: string; data: ProfileData; current?: number };

type Inspection = ProfileState & {
  identity: string;
  display: Record<'profile' | 'tower', Pick<ProfileState, 'names' | 'infusions'>>;
  // Only an explicit number choice may change the live editing group.
  manual?: number;
  selectionTouched?: boolean;
  namesTouched?: boolean;
};

export const all: Selection = { kind: 'all' };

export function group(number?: number): Selection {
  return number ? { kind: 'group', number } : all;
}

export function initial(identity: string): Inspection {
  return {
    identity,
    view: 'wheel',
    display: {
      profile: { names: false, infusions: true },
      tower: { names: true, infusions: true },
    },
    panel: 'table',
    selection: all,
    names: true,
    infusions: true,
  };
}

export function repeated(a: Selection, b: Selection) {
  switch (a.kind) {
    case 'aroma':
      return b.kind === 'aroma' && a.id === b.id;
    case 'group':
      return b.kind === 'group' && a.number === b.number;
    case 'cell':
      return b.kind === 'cell' && a.id === b.id && a.number === b.number;
    case 'all':
      return b.kind === 'all';
  }
}

// A draft may be replaced in another window while the inspector is open.
// Only the live working number can be intentionally empty.
export function reconcile(inspection: Inspection, route: Input) {
  const { data, identity } = route;

  if (identity !== inspection.identity || (!data.tree && inspection.view !== 'wheel')) {
    return initial(identity);
  }

  if (inspection.view === 'wheel') return inspection;

  const { selection, manual } = inspection;
  const exists = (n: number) => data.tracking && data.groups.some((g) => g.number === n);
  const valid =
    selection.kind === 'all' ||
    (selection.kind === 'group'
      ? exists(selection.number) ||
        (route.mode === 'live' && data.tracking && route.current === selection.number)
      : data.groups.some(
          (g) =>
            (selection.kind === 'aroma' || g.number === selection.number) &&
            g.picks.includes(selection.id),
        ));
  const keepManual = manual === undefined || (exists(manual) && !route.pending);

  if (valid && keepManual) return inspection;

  return {
    ...inspection,
    selection: valid ? selection : all,
    manual: keepManual ? manual : undefined,
  };
}
