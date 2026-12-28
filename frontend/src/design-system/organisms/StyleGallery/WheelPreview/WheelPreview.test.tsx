import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import '@/shared/i18n';
import { WheelPreview } from '@/design-system/organisms/StyleGallery/WheelPreview/WheelPreview';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('cancels the hovered canvas on leave, motion change, failed drawing and close', () => {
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
  const { container, rerender } = render(<WheelPreview wheel="minimal" open />);
  const disk = container.querySelector('[data-preview="minimal"]')!;
  const enter = () => fireEvent.pointerOver(disk, { pointerType: 'mouse' });
  const canvas = () => container.querySelector('canvas');
  fireEvent.pointerOver(disk, { pointerType: 'touch' });
  expect(canvas()).toBeNull();
  enter();
  expect(canvas()).toBeTruthy();
  fireEvent.pointerOut(disk);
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
  rerender(<WheelPreview wheel="minimal" open={false} />);
  expect(canvas()).toBeNull();
  expect(container.querySelector('[data-artwork=minimalist]')).toBeTruthy();
});
