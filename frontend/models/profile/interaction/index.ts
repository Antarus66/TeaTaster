import { useCallback, useEffect, useState } from 'react';
import type {
  ProfileEvent,
  ProfileProps,
  ProfileRoute,
  ProfileState,
  Selection,
  WorkspaceProps,
} from '../contracts';

type Input = ProfileRoute & Pick<WorkspaceProps, 'data' | 'identity' | 'current'>;

type Inspection = ProfileState & {
  identity: string;
  // Only an explicit number choice may change the live editing group.
  manual?: number;
};

const all: Selection = { kind: 'all' };
function group(number?: number): Selection {
  return number ? { kind: 'group', number } : all;
}

function initial(identity: string): Inspection {
  return {
    identity,
    view: 'wheel',
    panel: 'table',
    selection: all,
    playing: false,
    names: true,
    infusions: true,
  };
}

function repeated(a: Selection, b: Selection) {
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

export function useProfileController(
  route: Input,
): ProfileProps & { requestFullWheel: () => void } {
  const { identity, data } = route;
  const [inspection, set] = useState(() => initial(identity));
  if (identity !== inspection.identity || (!data.tree && inspection.view !== 'wheel')) {
    set(initial(identity));
  }

  // An asynchronous save failure must reveal the form without applying a pending choice.
  const requestFullWheel = useCallback(() => {
    set((previous) =>
      previous.identity === identity && previous.view !== 'wheel'
        ? { ...previous, view: 'wheel', manual: undefined, playing: false, selection: all }
        : previous,
    );
  }, [identity]);

  const current = data.tracking ? route.current || undefined : undefined;
  const state =
    inspection.view === 'wheel' ? { ...inspection, selection: group(current) } : inspection;
  const { selection, playing } = state;
  const number = selection.kind === 'group' ? selection.number : undefined;
  const numbers = data.tracking
    ? data.groups.flatMap(({ number }) => (number ? [number] : []))
    : [];
  // The adapter provides ordered recorded groups, excluding an empty working group.
  const next = numbers.find((n) => number !== undefined && n > number);
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      set((previous) => ({
        ...previous,
        selection: group(next),
        playing: next !== undefined,
      }));
    }, 1750);
    return () => clearTimeout(timer);
  }, [playing, number, next]);

  function dispatch(event: ProfileEvent) {
    if (!data.tree) return;
    if (event.type === 'view') {
      if (event.view === state.view) return;
      if (event.view !== 'wheel') {
        set({ ...state, view: event.view });
        return;
      }

      // Never derive a draft update from the displayed frame or a traced occurrence.
      const manual = inspection.manual;
      if (route.mode === 'live') {
        if (!route.pending && manual && manual !== current && numbers.includes(manual)) {
          route.onCurrent(manual);
        }
      } else if (number !== current) {
        route.onFilter(number);
      }
      requestFullWheel();
      return;
    }

    if (state.view === 'wheel') return;
    switch (event.type) {
      case 'panel':
        set({ ...state, panel: event.panel });
        break;
      case 'names':
      case 'infusions':
        set({ ...state, [event.type]: !state[event.type] });
        break;
      case 'select': {
        const choice = repeated(selection, event.selection) ? all : event.selection;
        if (choice.kind === 'group' && !numbers.includes(choice.number)) return;
        set({
          ...state,
          playing: false,
          selection: choice,
          manual: choice.kind === 'group' ? choice.number : state.manual,
        });
        break;
      }
      case 'play':
        if (numbers.length) set({ ...state, playing: true, selection: group(numbers[0]) });
        break;
      case 'pause':
        set({ ...state, playing: false });
        break;
    }
  }

  return { data, state, dispatch, requestFullWheel };
}
