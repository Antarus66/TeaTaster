import { useCallback, useState } from 'react';

import { all, group, initial, reconcile, repeated, type Input } from '@/shared/models/profile';
import type { ProfileEvent, ProfileProps } from '@/shared/types/profile';

export function useProfileController(
  route: Input,
  hideTowerNames = false,
): ProfileProps & { requestFullWheel: () => void } {
  const { identity, data } = route;
  const [inspection, set] = useState(() => initial(identity));
  const checked = reconcile(inspection, route);

  if (checked !== inspection) set(checked);

  // An asynchronous save failure must reveal the form without applying a pending choice.
  const requestFullWheel = useCallback(() => {
    set((previous) =>
      previous.identity === identity && previous.view !== 'wheel'
        ? { ...previous, view: 'wheel', manual: undefined, selection: all, selectionTouched: false }
        : previous,
    );
  }, [identity]);

  const current = data.tracking ? route.current || undefined : undefined;
  const state =
    inspection.view === 'wheel'
      ? { ...inspection, selection: group(current) }
      : { ...inspection, ...inspection.display[inspection.view] };
  const visibleState =
    hideTowerNames && state.view === 'tower' && !state.namesTouched
      ? { ...state, names: false }
      : state;
  const { selection } = state;
  const number = 'number' in selection ? selection.number : undefined;
  const numbers = data.tracking
    ? data.groups.flatMap(({ number }) => (number ? [number] : []))
    : [];

  function dispatch(event: ProfileEvent) {
    if (!data.tree) return;

    if (event.type === 'view') {
      if (event.view === state.view) return;

      if (event.view !== 'wheel') {
        // The wheel derives its own group. Inspection starts at All and persists across projections.
        set({ ...inspection, view: event.view });
        return;
      }

      // Never derive a draft update from a traced occurrence.
      const manual = inspection.manual;

      if (route.mode === 'live') {
        if (!route.pending && manual && manual !== current && numbers.includes(manual)) {
          route.onCurrent(manual);
        }
      } else if (inspection.selectionTouched && number !== current) {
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
        set({
          ...inspection,
          namesTouched:
            inspection.namesTouched || (state.view === 'tower' && event.type === 'names'),
          display: {
            ...inspection.display,
            [state.view]: {
              ...inspection.display[state.view],
              [event.type]: !visibleState[event.type],
            },
          },
        });
        break;
      case 'select': {
        const choice = repeated(selection, event.selection) ? all : event.selection;

        if (choice.kind === 'group' && !numbers.includes(choice.number)) return;

        set({
          ...state,
          selection: choice,
          selectionTouched: true,
          manual: choice.kind === 'group' ? choice.number : state.manual,
        });
        break;
      }
    }
  }

  return { data, state: visibleState, dispatch, requestFullWheel };
}
