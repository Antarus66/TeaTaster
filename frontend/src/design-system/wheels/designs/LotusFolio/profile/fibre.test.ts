import { afterEach, expect, test, vi } from 'vitest';
import { createPaperSource } from '@/design-system/wheels/designs/LotusFolio/profile/fibre';

afterEach(() => vi.unstubAllGlobals());

test('one image wakes mounted views and is immediately available to later views', () => {
  const tile = document.createElement('img');
  const load = vi.fn(function () {
    return tile;
  });
  vi.stubGlobal('Image', load);
  const source = createPaperSource();
  const redraw = vi.fn();
  const disposed = vi.fn();
  source.subscribe(disposed)();
  const release = source.subscribe(redraw);
  expect(source.read()).toBeUndefined();
  tile.dispatchEvent(new Event('load'));
  expect(disposed).not.toHaveBeenCalled();
  expect(redraw).toHaveBeenCalledOnce();
  release();
  source.subscribe(redraw)();
  expect(source.read()).toBe(tile);
  expect(load).toHaveBeenCalledOnce();
});

test('missing grain leaves the matte fallback available', () => {
  const tile = document.createElement('img');
  vi.stubGlobal('Image', function () {
    return tile;
  });
  const source = createPaperSource();
  const redraw = vi.fn();
  source.subscribe(redraw);
  tile.dispatchEvent(new Event('error'));
  expect(source.read()).toBeUndefined();
  expect(redraw).not.toHaveBeenCalled();
});
