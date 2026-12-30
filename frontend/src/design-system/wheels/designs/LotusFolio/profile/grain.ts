import type { Projection } from '@/design-system/profile/projection/projection';
import type { Vertex } from '@/shared/models/profile';
import { projectGrain } from '@/design-system/wheels/designs/LotusFolio/profile/mesh';

// Read the shared tile once. Only luminosity and coverage affect the matte
// finish. Interpolate premultiplied samples so translucent fibres stay soft.
function sampler(tile: ImageData, pixels: Uint8ClampedArray) {
  const { width, height, data } = tile;
  const light = new Float32Array(width * height);
  const alpha = new Float32Array(width * height);

  for (let i = 0; i < light.length; i++) {
    const j = 4 * i;
    alpha[i] = data[j + 3];
    light[i] = alpha[i] * (0.3 * data[j] + 0.59 * data[j + 1] + 0.11 * data[j + 2]);
  }

  return function shade(index: number, u: number, v: number) {
    const x = Math.floor(u);
    const y = Math.floor(v);
    const left = ((x % width) + width) % width;
    const right = (left + 1) % width;
    const top = ((y % height) + height) % height;
    const bottom = (top + 1) % height;
    const dx = u - x;
    const dy = v - y;
    function blend(channel: Float32Array) {
      const a = channel[top * width + left] * (1 - dx) + channel[top * width + right] * dx;
      const b = channel[bottom * width + left] * (1 - dx) + channel[bottom * width + right] * dx;
      return a * (1 - dy) + b * dy;
    }
    const coverage = blend(alpha);
    const value = coverage ? blend(light) / coverage : 0;
    const i = index * 4;
    pixels[i] = value;
    pixels[i + 1] = value;
    pixels[i + 2] = value;
    pixels[i + 3] = coverage;
  };
}

function prepare(tile: HTMLImageElement) {
  const canvas = document.createElement('canvas');
  const size = Math.max(tile.naturalWidth, tile.naturalHeight);
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d', { willReadFrequently: true });

  if (!context) return;

  context.drawImage(tile, 0, 0);
  const source = context.getImageData(0, 0, tile.naturalWidth, tile.naturalHeight);
  const image = context.createImageData(size, size);
  const raster = { size, depth: new Float32Array(size * size), shade: sampler(source, image.data) };
  return { context, image, raster };
}

const buffers = new WeakMap<HTMLImageElement, ReturnType<typeof prepare>>();

function flatGrain(ctx: CanvasRenderingContext2D, tile: HTMLImageElement) {
  const pattern = ctx.createPattern(tile, 'repeat');

  if (!pattern) return;

  const rect = ctx.canvas.getBoundingClientRect();
  pattern.setTransform(new DOMMatrix().translate(-rect.left, -rect.top));
  return function draw() {
    ctx.fillStyle = pattern;
    ctx.fill();
    ctx.fill();
  };
}

export function petalGrain(
  ctx: CanvasRenderingContext2D,
  frame: Projection,
  tile: HTMLImageElement,
) {
  if (!frame.lift) return flatGrain(ctx, tile);

  if (!buffers.has(tile)) buffers.set(tile, prepare(tile));

  const buffer = buffers.get(tile);

  if (!buffer) return;

  const { context, image, raster } = buffer;
  const density = ctx.getTransform().a;
  return function draw(curves: Vertex[][]) {
    const { width, height, left, top, scale } = projectGrain(raster, frame, curves, density);
    context.putImageData(image, 0, 0, 0, 0, width, height);
    // Only the rows used by this petal need clearing for the next one.
    image.data.fill(0, 0, raster.size * height * 4);
    ctx.save();
    ctx.clip();

    for (let i = 0; i < 2; i++) {
      ctx.drawImage(context.canvas, 0, 0, width, height, left, top, width / scale, height / scale);
    }

    ctx.restore();
  };
}
