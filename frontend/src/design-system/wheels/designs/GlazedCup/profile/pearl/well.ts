import {
  wellRadius,
  type Glaze,
  type Well,
} from '@/design-system/wheels/designs/GlazedCup/profile/contract';
import { clamp, type Projection } from '@/design-system/profile/projection/projection';
import { enamel } from '@/design-system/wheels/designs/GlazedCup/profile/pearl/enamel';

// A scene keeps one immutable Glaze for a given wheel, observations and
// selection. A replacement invalidates the well. Retain one canvas per live
// Glaze, independently of camera pose, pointer, translated names or lift.
const textures = new WeakMap<Glaze, HTMLCanvasElement>();
const referenceSize = 704;

function textureSize(resolution: number, sources: number) {
  // Keep the nine-pigment study at full size. Cap the work for dense records
  // at the equivalent of twelve pigments on the full reference canvas.
  const limit = Math.floor(referenceSize * Math.sqrt(12 / Math.max(12, sources)));
  return clamp(Number.isFinite(resolution) ? Math.round(resolution) : referenceSize, 1, limit);
}

export const well: Well = (glaze, resolution) => {
  const size = textureSize(resolution, glaze.strongest.length);
  const cached = textures.get(glaze);

  if (cached?.width === size) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (!ctx) throw Error('The Glazed Cup well needs a 2D canvas.');

  const pixels = ctx.createImageData(size, size);
  enamel(pixels.data, size, glaze);
  ctx.putImageData(pixels, 0, 0);
  textures.set(glaze, canvas);
  return canvas;
};

// In the texture, right is positive x and down is positive z. Apply the same
// ground projection as the wheel disk without replacing the device scale.
export function paintWell(
  ctx: CanvasRenderingContext2D,
  frame: Projection,
  texture: HTMLCanvasElement,
  opacity: number,
): void {
  if (opacity <= 0) return;

  const { cosine, sine, tilt } = frame.basis;
  const { scale } = frame;
  const center = frame.project({ x: 0, y: 0, z: 0 });
  ctx.save();
  ctx.globalAlpha = clamp(opacity);
  ctx.transform(
    scale * cosine,
    -scale * tilt * sine,
    scale * sine,
    scale * tilt * cosine,
    center.x,
    center.y,
  );
  ctx.drawImage(texture, -wellRadius, -wellRadius, 2 * wellRadius, 2 * wellRadius);
  ctx.restore();
}
