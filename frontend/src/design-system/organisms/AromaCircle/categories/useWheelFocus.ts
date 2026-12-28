import {
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  type FocusEvent,
  type RefObject,
} from 'react';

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
export function useWheelFocus(compact: boolean) {
  const ref = useRef<SVGSVGElement>(null);
  const { last, events } = useRememberFocus();

  useLayoutEffect(() => {
    const wheel = ref.current;
    const target = last.current;

    if (!wheel || !target || wheel.closest('[inert]')) return;

    if (target.isConnected && target.matches('[role=button],button')) return;

    if (document.activeElement !== document.body && document.activeElement !== target) return;

    const id = target.getAttribute('data-id') ?? target.getAttribute('data-strength-id');
    const notes = wheel.querySelectorAll<SVGGElement>('[data-tier=note][role=button]');
    const match = Array.from(notes).find((note) => note.dataset.id === id);
    (match ?? wheel).focus({ preventScroll: true });
  }, [compact, last]);

  return { ref, ...events };
}
