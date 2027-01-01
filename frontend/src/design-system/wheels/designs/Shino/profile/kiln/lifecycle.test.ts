import { Texture } from 'three';
import { saucer } from '@/design-system/wheels/designs/Shino/profile/kiln/saucer';
import { renderHook, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { sceneGeometry } from '@/design-system/wheels/rendering/scene';
import { shinoData } from '@stories/profile/shino';
import { useKiln } from '@/design-system/wheels/designs/Shino/profile/useKiln';
import { createKiln } from '@/design-system/wheels/designs/Shino/profile/kiln/surface';

vi.mock('@/design-system/wheels/designs/Shino/profile/kiln/surface', () => ({
  createKiln: vi.fn(),
}));

it('loads on request, reuses the active scene and releases it on leave', async () => {
  const model = sceneGeometry({ style: 'shino', data: shinoData });
  const failed = vi.fn();
  const dispose = vi.fn();
  const renderer = { dispose, artwork: vi.fn(), visible: vi.fn(), hasBody: true };
  vi.mocked(createKiln).mockReturnValue(renderer);
  const { result, rerender, unmount } = renderHook(
    (active: boolean) => useKiln(active ? model : undefined, failed),
    { initialProps: false },
  );
  expect(createKiln).not.toHaveBeenCalled();
  rerender(true);
  await waitFor(() => expect(result.current.kiln).toBe(renderer));
  rerender(true);
  expect(createKiln).toHaveBeenCalledOnce();
  rerender(false);
  expect(dispose).toHaveBeenCalledOnce();
  vi.mocked(createKiln).mock.calls[0][2]();
  expect(failed).not.toHaveBeenCalled();
  vi.mocked(createKiln).mockImplementationOnce(() => {
    throw Error('WebGL unavailable');
  });
  rerender(true);
  expect(result.current.kiln).toBeUndefined();
  await waitFor(() => expect(failed).toHaveBeenCalledOnce());
  rerender(false);
  rerender(true);
  await waitFor(() => expect(result.current.kiln).toBe(renderer));
  unmount();
  expect(dispose).toHaveBeenCalledTimes(2);
});

it('ignores stale localized ink and releases pending images on teardown', () => {
  const images: HTMLImageElement[] = [];
  const drawImage = vi.fn();
  const redraw = vi.fn();
  const failed = vi.fn();
  vi.stubGlobal(
    'Image',
    class {
      constructor() {
        const image = document.createElement('img');
        images.push(image);
        return image;
      }
    },
  );
  const canvas = vi
    .spyOn(HTMLCanvasElement.prototype, 'getContext')
    .mockReturnValue({ drawImage, clearRect: vi.fn() } as unknown as CanvasRenderingContext2D);
  const texture = new Texture();
  const dish = saucer(texture, redraw, failed);
  try {
    const art = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    dish.print(art, 'en', 'all');
    dish.print(art, 'ua', 'all');
    dish.print(art, 'ua', 'all');
    expect(images).toHaveLength(2);
    images[1].dispatchEvent(new Event('load'));
    images[0].dispatchEvent(new Event('load'));
    images[0].dispatchEvent(new Event('error'));
    expect(drawImage).toHaveBeenCalledWith(images[1], 0, 0);
    dish.print(art, 'cs', 'all');
  } finally {
    dish.dispose();
    texture.dispose();
    canvas.mockRestore();
    vi.unstubAllGlobals();
  }
  images[2].dispatchEvent(new Event('load'));
  images[2].dispatchEvent(new Event('error'));
  expect(redraw).toHaveBeenCalledOnce();
  expect(failed).not.toHaveBeenCalled();
});
