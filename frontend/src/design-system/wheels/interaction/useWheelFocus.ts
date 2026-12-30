import {
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  type FocusEvent,
  type RefObject,
} from 'react';

import type { Aroma } from '@/shared/models/wheel';

export const wheelFocusContext = createContext<RefObject<Element | null> | null>(null);

export function useRememberFocus() {
  const local = useRef<Element | null>(null);
  const last = useContext(wheelFocusContext) ?? local;

  function remember(event: FocusEvent) {
    last.current = event.target;
  }

  function forget(event: FocusEvent) {
    if (event.relatedTarget) last.current = null;
  }

  return { last, events: { onFocusCapture: remember, onBlurCapture: forget } };
}

// Only restore focus if reflow removed or deactivated the user's previous target.
export function useWheelFocus(
  compact: boolean,
  inkLeaves?: Aroma[],
  dialogChoiceRef?: RefObject<string | undefined>,
) {
  const ref = useRef<SVGSVGElement>(null);
  const { last, events } = useRememberFocus();

  useLayoutEffect(() => {
    const wheel = ref.current;
    const target = last.current;

    if (!wheel || wheel.closest('[inert]')) return;

    const choice = !compact && inkLeaves && dialogChoiceRef?.current;

    if (dialogChoiceRef && (!compact || !inkLeaves)) dialogChoiceRef.current = undefined;

    if (!target && !choice) return;

    if (!choice && target?.isConnected && target.matches('[role=button],button')) return;

    if (document.activeElement !== document.body && document.activeElement !== target) return;

    const id =
      choice || target?.getAttribute('data-id') || target?.getAttribute('data-strength-id');

    if (inkLeaves) {
      const group = inkLeaves.find((leaf) => leaf.id === id)?.parent.id;
      const candidates = wheel.querySelectorAll<SVGGElement>('[role=button]');
      const match = Array.from(candidates).find((el) =>
        compact
          ? group && el.dataset.category === group
          : el.dataset.id === (id ?? target?.getAttribute('data-first-aroma')),
      );
      (match ?? wheel).focus({ preventScroll: true });
      return;
    }

    const notes = wheel.querySelectorAll<SVGGElement>('[data-tier=note][role=button]');
    const match = Array.from(notes).find((note) => note.dataset.id === id);
    (match ?? wheel).focus({ preventScroll: true });
  }, [compact, last, inkLeaves, dialogChoiceRef]);

  return { ref, ...events };
}
