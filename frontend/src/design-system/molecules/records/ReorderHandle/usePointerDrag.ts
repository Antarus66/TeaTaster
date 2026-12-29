import { useEffect, useRef, type PointerEvent } from 'react';

type Gesture = {
  listeners: AbortController;
  pointer: number;
  start: number;
  button: HTMLButtonElement;
  row: HTMLLIElement;
  target?: HTMLLIElement;
};

function markDestination(gesture: Gesture, event: PointerEvent) {
  const { row, start, target } = gesture;

  if (target) delete target.dataset.insert;

  const { clientX, clientY } = event;
  row.dataset.dragging = 'true';
  row.style.translate = '0 ' + (clientY - start) + 'px';
  const over = document.elementFromPoint(clientX, clientY)?.closest('li');
  gesture.target = undefined;

  if (!over || row === over || row.parentElement !== over.parentElement) return;

  gesture.target = over;
  const below = row.compareDocumentPosition(over) & Node.DOCUMENT_POSITION_FOLLOWING;
  over.dataset.insert = below ? 'after' : 'before';
}

export function usePointerDrag(
  disabled: boolean,
  drop: (target: string) => void,
  cancel: () => void,
) {
  const active = useRef<Gesture | undefined>(undefined);
  const dragged = useRef(false);

  function release() {
    const gesture = active.current;

    if (!gesture) return;

    active.current = undefined;
    gesture.listeners.abort();
    const { row, target, button, pointer } = gesture;
    delete row.dataset.dragging;
    row.style.removeProperty('translate');

    if (target) delete target.dataset.insert;

    if (button.hasPointerCapture(pointer)) button.releasePointerCapture(pointer);
  }

  useEffect(() => {
    if (disabled) release();

    return release;
  }, [disabled]);

  function onPointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (disabled || event.button !== 0 || !event.isPrimary) return;

    const button = event.currentTarget;
    const row = button.closest('li');

    if (!row) return;

    dragged.current = false;
    button.focus({ preventScroll: true });
    button.setPointerCapture(event.pointerId);
    const listeners = new AbortController();
    active.current = { button, row, pointer: event.pointerId, start: event.clientY, listeners };
    function escape(key: KeyboardEvent) {
      if (key.key === 'Escape') abort();
    }
    document.addEventListener('keydown', escape, { signal: listeners.signal });
    window.addEventListener('blur', abort, { signal: listeners.signal });
  }

  function onPointerMove(event: PointerEvent) {
    const gesture = active.current;

    if (!gesture || event.pointerId !== gesture.pointer) return;

    if (!dragged.current && Math.abs(event.clientY - gesture.start) < 5) return;

    dragged.current = true;
    markDestination(gesture, event);
  }

  function onPointerUp(event: PointerEvent) {
    const gesture = active.current;

    if (!gesture || event.pointerId !== gesture.pointer) return;

    if (dragged.current) markDestination(gesture, event);

    const target = gesture.target?.dataset.id;
    release();

    if (target) drop(target);
    else if (dragged.current) cancel();
  }

  function abort() {
    if (!active.current) return;

    dragged.current = true;
    release();
    cancel();
  }
  function suppressClick() {
    return dragged.current;
  }
  const events = {
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel: abort,
    onLostPointerCapture: abort,
  };
  return { events, suppressClick };
}
