import { rgb } from 'd3';
import type { Projection } from '@/design-system/profile/projection/projection';
import type { Billow } from '@/design-system/wheels/designs/CloudyMountains/profile/volume/clouds';

// Rotate the horizontal axes of the ellipsoid into the camera basis.
// Conditioning on a screen row yields an ellipse in screen x and depth.
function section(ball: Billow, basis: Projection['basis'], size: number) {
  const { cosine, sine, tilt, rise } = basis;
  const along = Math.sin(ball.angle) * cosine - Math.cos(ball.angle) * sine;
  const forward = -Math.cos(ball.angle) * cosine - Math.sin(ball.angle) * sine;
  const length = ball.length * size;
  const width = ball.width * size;
  const height = ball.height * size;
  const stretch = length ** 2 - width ** 2;
  const horizontal = width ** 2 + stretch * along ** 2;
  const depth = width ** 2 + stretch * forward ** 2;
  const skew = stretch * along * forward;
  const vertical = depth * tilt ** 2 + (height * rise) ** 2;
  const shift = (skew * tilt) / vertical;
  const halfWidth2 = horizontal - shift * skew * tilt;
  const slopeY = ((depth - height ** 2) * tilt * rise) / vertical;
  const slopeX = (skew * (rise - slopeY * tilt)) / halfWidth2;
  const halfDepth = (length * width * height) / Math.sqrt(vertical * halfWidth2);

  return { vertical, shift, halfWidth2, slopeX, slopeY, halfDepth };
}

type Surface = Readonly<{
  width: number;
  height: number;
  depth: Float32Array;
  image: Pick<ImageData, 'data'>;
}>;

// Accumulate the front of the solid union and gently round nearby joins.
export function projectClouds(
  view: Pick<Projection, 'basis' | 'scale' | 'project'>,
  solid: readonly Billow[],
  scale: number,
  surface: Surface,
) {
  const { width: w, height: h, depth, image } = surface;
  const pixels = image.data;
  depth.fill(-1e5);
  const { cosine, sine, rise, tilt } = view.basis;
  const size = scale * view.scale;
  const joint = 14 * size;

  for (const ball of solid) {
    const at = view.project(ball);
    const x = at.x * scale;
    const y = at.y * scale;
    const z = ((ball.z * cosine - ball.x * sine) * rise + ball.y * tilt) * size;
    const color = rgb(ball.color);
    const { vertical, shift, halfWidth2, slopeX, slopeY, halfDepth } = section(
      ball,
      view.basis,
      size,
    );
    const from = Math.max(1, Math.ceil(y - Math.sqrt(vertical)));
    const to = Math.min(h - 2, Math.floor(y + Math.sqrt(vertical)));

    for (let j = from; j <= to; j++) {
      const dy = j - y;
      const center = x + shift * dy;
      const middle = z + slopeY * dy;
      const span = 1 - dy ** 2 / vertical;
      const half = Math.sqrt(halfWidth2 * span);
      const end = Math.min(w - 2, Math.floor(center + half));

      for (let i = Math.max(1, Math.ceil(center - half)); i <= end; i++) {
        const dx = i - center;
        const d =
          middle + slopeX * dx + halfDepth * Math.sqrt(Math.max(0, span - dx ** 2 / halfWidth2));
        const idx = j * w + i;
        const old = depth[idx];

        // Blend the published washes across the same soft join as the depth.
        const weight = Math.max(0, Math.min(1, 0.5 + (d - old) / (2 * joint)));
        const k = idx * 4;

        // Reuse the pending alpha byte to locate the front infusion until shading.
        if (d > old) pixels[k + 3] = ball.layer;

        pixels[k] += (color.r - pixels[k]) * weight;
        pixels[k + 1] += (color.g - pixels[k + 1]) * weight;
        pixels[k + 2] += (color.b - pixels[k + 2]) * weight;

        const overlap = Math.max(0, joint - Math.abs(old - d));
        depth[idx] = Math.max(d, old) + (overlap * overlap) / (4 * joint);
      }
    }
  }
}
