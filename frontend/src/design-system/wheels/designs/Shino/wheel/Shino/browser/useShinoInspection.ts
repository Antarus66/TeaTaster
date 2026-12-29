import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useShelf } from '@/design-system/wheels/designs/Shino/wheel/Shino/browser/ShelfScope';
import type { Inspection } from '@/design-system/wheels/designs/Shino/wheel/Shino/List';

export function useShinoInspection(enabled: boolean) {
  const parent = useShelf();
  const shelf = enabled ? parent?.element : null;
  const [current, focus] = useState<Inspection>();
  const origin = useRef<SVGGElement | null>(null);

  if (!shelf && current) focus(undefined);

  useLayoutEffect(() => {
    if (!current || !shelf) return;

    shelf.scrollTo?.({ top: 0 });
    shelf.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true });
  }, [current, shelf]);

  function close() {
    focus(undefined);
    origin.current?.focus({ preventScroll: true });
  }

  function inspect(next: Inspection, trigger: SVGGElement) {
    if (next.family === current?.family && next.group === current.group) return close();

    origin.current = trigger;
    parent?.show();
    focus(next);
  }

  function escape(e: KeyboardEvent<SVGGElement>) {
    if (e.key !== 'Escape' || !current || e.defaultPrevented) return;

    if (
      e.target instanceof Element &&
      e.target.closest('[data-intensity-popup], input[type=range]')
    ) {
      return;
    }

    close();
  }

  return { current, inspect, close, escape, shelf };
}
