import { expect, waitFor } from 'storybook/test';
import { AromaTree } from '../models/aroma/AromaTree';
import type { RawAromaTree } from '../models/aroma/RawAromaTree';

export async function verifyWheelPaper(canvas: HTMLElement, root: RawAromaTree) {
  const tree = new AromaTree(root);
  const colors = new Map(tree.leaves().map((leaf) => [leaf.id, leaf.getColor()]));
  await waitFor(async () => {
    const wheel = canvas.querySelector('svg[data-aroma-wheel]');
    const bands = wheel?.querySelectorAll('[data-ring="outer"]');
    await expect(bands?.length).toBeGreaterThan(0);
    const layer = getComputedStyle(wheel!.parentElement!, '::after');
    await expect(layer.mixBlendMode).toBe('luminosity');
    await expect(layer.pointerEvents).toBe('none');
    const blush = wheel!.querySelector('path[fill="var(--tt-wheel-blush)"]');
    await expect(blush).toHaveAttribute('opacity', '.58');
    await expect(layer.maskSize).toBe('100% 100%, 50% 100%');
    await expect(layer.maskRepeat).toBe('no-repeat, no-repeat');
    await expect(
      Array.from(bands!, (band) => {
        const path = band.querySelector('path')!;
        return (
          path.getAttribute('fill') === colors.get(band.getAttribute('data-id')!) &&
          Number(path.getAttribute('fill-opacity')) === 0.86
        );
      }),
    ).not.toContain(false);
  });
}
