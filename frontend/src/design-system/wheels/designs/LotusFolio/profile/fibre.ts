import { useSyncExternalStore } from 'react';
import fibre from '@public/paper-fibre.png';

const source = typeof fibre === 'string' ? fibre : fibre.src;

export function createPaperSource() {
  let image: HTMLImageElement | undefined;
  let loaded: HTMLImageElement | undefined;
  const listeners = new Set<() => void>();

  function subscribe(redraw: () => void) {
    if (!image) {
      const tile = new Image();
      image = tile;
      tile.onload = () => {
        loaded = tile;

        for (const listener of listeners) listener();
      };
      tile.src = source;
    }

    listeners.add(redraw);
    return () => {
      listeners.delete(redraw);
    };
  }
  return { subscribe, read: () => loaded };
}
export const lotusPaper = createPaperSource();
const empty = () => undefined;
const idle = () => empty;

export function useLotusPaper(enabled: boolean) {
  return useSyncExternalStore(
    enabled ? lotusPaper.subscribe : idle,
    enabled ? lotusPaper.read : empty,
    empty,
  );
}
