import { useLayoutEffect, useRef } from 'react';
import { placeCards } from '@/features/history/components/HistoryAlbum/placement';
import type { TimelineData } from '@/features/history/types/history.types';

function clearPlacement(cards: HTMLElement[]) {
  for (const card of cards) {
    card.style.removeProperty('--album-slot');
    card.style.removeProperty('--album-top');
  }
}

function arrange(grid: HTMLElement, cards: HTMLElement[]) {
  const heights = cards.map((card) => card.getBoundingClientRect().height);
  const gap = parseFloat(getComputedStyle(grid).rowGap);

  if (!Number.isFinite(gap) || heights.some((height) => !height)) return clearPlacement(cards);

  // The shared grid row grows to the largest top margin plus card height.
  placeCards(heights, gap).forEach(({ column, top }, index) => {
    const card = cards[index];
    card.style.setProperty('--album-slot', '1 / ' + column);
    card.style.setProperty('--album-top', top + 'px');
  });
}

export function useMasonry(results: TimelineData['results']) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const grid = ref.current;

    if (!grid || !results.length || typeof ResizeObserver === 'undefined') return;

    const cards = Array.from(grid.children).filter(
      (child): child is HTMLElement => child instanceof HTMLElement,
    );
    const update = () => arrange(grid, cards);
    let frame = 0;
    const observer = new ResizeObserver(() => {
      if (frame) cancelAnimationFrame(frame);

      frame = requestAnimationFrame(update);
    });
    update();

    // Placement changes the grid height. Observe only its inputs to avoid a resize loop.
    for (const card of cards) observer.observe(card, { box: 'border-box' });

    return () => {
      observer.disconnect();

      if (frame) cancelAnimationFrame(frame);

      clearPlacement(cards);
    };
  }, [results]);
  return ref;
}
