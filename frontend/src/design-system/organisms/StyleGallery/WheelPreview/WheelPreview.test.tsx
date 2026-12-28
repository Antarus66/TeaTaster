import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import '@/shared/i18n';
import { flowingLayout, reviewRoot } from '@/shared/models/wheel';
import {
  flowingTree,
  minimalTree,
} from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import { WheelPreview } from '@/design-system/organisms/StyleGallery/WheelPreview/WheelPreview';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('keeps the approved localized groups and all retained Spring Mist identities', () => {
  const original = minimalTree.leaves();
  const current = flowingTree.leaves();
  expect(reviewRoot({ revision: 3, root: flowingTree.raw })).toBe(flowingTree.raw);
  expect(original).toHaveLength(144);
  expect(current).toHaveLength(136);
  const seeds = new Set(current.map((node) => node.id));
  expect(original.filter((node) => !seeds.has(node.id)).map((node) => node.name)).toEqual([
    'Grapefruit',
    'Lime',
    'Plum',
    'Blackcurrant',
    'Muscat grape',
    'Honeydew melon',
    'Longan',
    'Lychee',
  ]);

  for (const compact of [false, true]) {
    const { families } = flowingLayout(flowingTree, compact);
    expect(families).toHaveLength(16);
    expect(families.flatMap((f) => f.parts)).toHaveLength(44);
    expect(families[2].angle).toBeCloseTo(0, 10);
    expect(families[3].parts.map((p) => p.leaves.length)).toEqual([3, 2, 3, 2, 2]);
    expect(families.reduce((sum, f) => sum + f.span, 0)).toBeCloseTo(360, 10);
  }
});

function expectMountainPreview(disk: Element, compact: boolean) {
  const { families } = flowingLayout(flowingTree, compact, 'cloudy-mountains');
  const angles = families.flatMap(({ parts }) => parts.map(({ angle }) => `rotate(${angle})`));
  expect(disk.querySelectorAll('[data-tier=family]:has(text)')).toHaveLength(16);
  expect(disk.querySelectorAll('[data-tier=group] text')).toHaveLength(44);
  expect(disk.querySelectorAll('[data-tier=note] text')).toHaveLength(compact ? 0 : 136);
  expect(disk.querySelector('[role=button]')).toBeNull();
  const groups = disk.querySelectorAll('[data-tier=group]');
  expect(Array.from(groups, (group) => group.getAttribute('transform'))).toEqual(angles);
}

it.each(['minimal', 'cloudy-mountains'] as const)(
  'cancels the %s canvas on leave, motion change, failed drawing and close',
  (wheel) => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(private callback: ResizeObserverCallback) {}
        observe() {
          this.callback(
            [{ contentRect: new DOMRectReadOnly(0, 0, 160, 160) } as ResizeObserverEntry],
            this,
          );
        }
        disconnect() {}
        unobserve() {}
      },
    );
    const media = Object.assign(new EventTarget(), { matches: true });
    vi.stubGlobal('matchMedia', () => media);
    const request = vi.fn((_callback: FrameRequestCallback) => 7);
    const cancel = vi.fn();
    vi.stubGlobal('requestAnimationFrame', request);
    vi.stubGlobal('cancelAnimationFrame', cancel);
    const { container, rerender } = render(<WheelPreview wheel={wheel} open />);
    const disk = container.querySelector('[data-preview]')!;
    const enter = () => fireEvent.pointerOver(disk, { pointerType: 'mouse' });
    const canvas = () => container.querySelector('canvas');
    fireEvent.pointerOver(disk, { pointerType: 'touch' });
    expect(canvas()).toBeNull();

    if (wheel === 'cloudy-mountains') expectMountainPreview(disk, true);

    enter();
    expect(canvas()).toBeTruthy();

    if (wheel === 'cloudy-mountains') expectMountainPreview(disk, false);

    fireEvent.pointerOut(disk);

    if (wheel === 'cloudy-mountains') expectMountainPreview(disk, true);

    expect(cancel).toHaveBeenCalledWith(7);
    expect(canvas()).toBeNull();
    enter();
    media.matches = false;
    act(() => {
      media.dispatchEvent(new Event('change'));
    });
    enter();
    expect(canvas()).toBeNull();
    media.matches = true;
    enter();
    vi.spyOn(canvas()!, 'getContext').mockReturnValue(null);
    act(() => request.mock.calls.at(-1)![0](100));
    expect(canvas()).toBeNull();
    enter();
    expect(canvas()).toBeTruthy();
    rerender(<WheelPreview wheel={wheel} open={false} />);
    expect(canvas()).toBeNull();
    const art = wheel === 'minimal' ? 'minimalist' : wheel;
    expect(container.querySelector(`[data-artwork="${art}"]`)).toBeTruthy();

    if (wheel === 'cloudy-mountains') {
      const painting = container.querySelector('image')?.getAttribute('href');
      expect(painting).toBeTruthy();
      rerender(<WheelPreview wheel={wheel} open phone />);
      expectMountainPreview(container, true);
      expect(container.querySelectorAll('image')).toHaveLength(1);
      expect(container.querySelector('image')?.getAttribute('href')).toBe(painting);
      expect(container.querySelector('canvas,[role=button]')).toBeNull();
    }
  },
);
