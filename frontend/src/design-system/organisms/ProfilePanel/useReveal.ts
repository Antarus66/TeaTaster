import { useLayoutEffect, useRef } from 'react';

import type { PanelTab, ProfileGroup, Selection } from '@/shared/types/profile';

export type Rows = {
  groups: readonly ProfileGroup[];
  rows: readonly { id: string; label: string; color: string }[];
  selection: Selection;
  select: (selection: Selection) => void;
};

function revealSelection(tray: HTMLDivElement) {
  const target = tray.querySelector<HTMLElement>('[data-reveal="true"]');

  if (!target) return;

  const bounds = tray.getBoundingClientRect();
  // On short screens long tea facts can fill the entire outer scroll.
  // Reveal the tray as well, without changing browser zoom or page scroll.
  const sheet = tray.parentElement;

  if (sheet && sheet.scrollHeight > sheet.clientHeight) {
    const top = sheet.getBoundingClientRect().top + sheet.clientTop;

    if (bounds.top < top || bounds.height > sheet.clientHeight) {
      sheet.scrollTop += bounds.top - top;
    } else if (bounds.bottom > top + sheet.clientHeight) {
      sheet.scrollTop += Math.ceil(bounds.bottom - top - sheet.clientHeight);
    }
  }

  const viewport = tray.getBoundingClientRect();
  const cell = (target.closest('th,td') ?? target).getBoundingClientRect();
  const header = tray.querySelector('thead');
  const left = bounds.left + (header?.querySelector('th')?.offsetWidth ?? 0);
  const top = viewport.top + (header?.offsetHeight ?? 0);

  if (cell.left < left) {
    tray.scrollLeft -= Math.ceil(left - cell.left);
  } else if (cell.right > bounds.left + tray.clientWidth) {
    tray.scrollLeft += Math.ceil(cell.right - bounds.left - tray.clientWidth);
  }

  if (!target.closest('thead')) {
    if (cell.top < top || cell.height > viewport.top + tray.clientHeight - top) {
      tray.scrollTop += cell.top - top;
    } else if (cell.bottom > viewport.top + tray.clientHeight) {
      tray.scrollTop += Math.ceil(cell.bottom - viewport.top - tray.clientHeight);
    }
  }
}

// Keep movement inside the table, accounting for the frozen row and column.
// A resize can change how many columns fit after the scene has settled.
export function useReveal(panel: PanelTab, selection: Selection, language: string) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const tray = ref.current;

    if (!tray) return;

    const reveal = () => revealSelection(tray);
    const summary = tray.nextElementSibling;

    if (summary) summary.scrollTop = 0;

    // On a very short screen make the tapped cell's description visible too.
    if (selection.kind === 'cell' && panel === 'table' && tray.parentElement) {
      tray.parentElement.scrollTop = tray.parentElement.scrollHeight;
    }

    reveal();

    if (typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(reveal);
    observer.observe(tray);

    // Loading the number font can reflow every preceding infusion independently
    // of the fixed-height tray. Recheck the selection after that reflow.
    if (tray.firstElementChild) observer.observe(tray.firstElementChild);

    return () => observer.disconnect();
  }, [panel, selection, language]);

  return ref;
}
