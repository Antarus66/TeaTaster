// Sample the unpainted area over the bridge, once per page.
// This is an optical layer over the pigments. The wheel asset stays untouched.
import { useEffect, useState } from 'react';
import painting from '@/design-system/wheels/designs/Shino/wheel/Shino/paintings.png';
import type { Projection } from '@/design-system/profile/projection/projection';
import { mix } from '@/shared/models/profile';

const width = 218;
const height = 172;
const source = typeof painting === 'string' ? painting : painting.src;

// Blend the edges of the sample before projecting it. One continuous glaze
// covers the bowl, with the pigment of each petal underneath.
function samplePorcelain(raw: Uint8ClampedArray) {
  const blend = 16;
  const w = width - blend;
  const h = height - blend;
  const tile = new Float32Array(w * h);
  function row(x: number, y: number) {
    const start = (y * width + x) * 4 + 1;
    return x >= blend ? raw[start] : mix(raw[start + w * 4], raw[start], x / blend);
  }

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const current = row(x, y);
      tile[y * w + x] = y >= blend ? current : mix(row(x, y + h), current, y / blend);
    }
  }

  const valueAt = (x: number, y: number) => tile[((y + h) % h) * w + ((x + w) % w)];
  return (u: number, v: number) => {
    const x = Math.floor(u);
    const y = Math.floor(v);
    const top = mix(valueAt(x, y), valueAt(x + 1, y), u - x);
    const bottom = mix(valueAt(x, y + 1), valueAt(x + 1, y + 1), u - x);
    return mix(top, bottom, v - y);
  };
}

function enamel(image: HTMLImageElement) {
  const tile = document.createElement('canvas');
  tile.width = width;
  tile.height = height;
  const c = tile.getContext('2d')!;
  c.drawImage(image, 1028, 842, width, height, 0, 0, width, height);
  const raw = c.getImageData(0, 0, width, height).data;
  const sample = samplePorcelain(raw);
  const size = 720;
  tile.width = tile.height = size;
  const layer = c.createImageData(size, size);

  for (let j = 0; j < size; j++) {
    const drift = 16 * Math.sin(j / 94) + 3 * Math.sin(j / 33);

    for (let i = 0; i < size; i++) {
      const u = 0.64 * i + 0.15 * j + drift + 97;
      const v = 0.64 * j - 0.15 * i + 13 * Math.cos(i / 101) + 3 * Math.cos(i / 22) + 145;
      const value = sample(u, v);
      // Warm oxide collects in recesses. Bright flecks on the lip catch the light.
      const nearby =
        (sample(u - 3, v) + sample(u + 3, v) + sample(u, v - 3) + sample(u, v + 3)) / 4;
      const depth = (nearby - value) * 0.55 + (188 - value) * 0.45;
      const off = 4 * (j * size + i);
      layer.data[off] = depth > 0 ? 117 : 255;
      layer.data[off + 1] = depth > 0 ? 59 : 250;
      layer.data[off + 2] = depth > 0 ? 21 : 230;
      layer.data[off + 3] = Math.min(198, Math.abs(depth) * (depth > 0 ? 3.8 : 2.7));
    }
  }

  c.putImageData(layer, 0, 0);
  return tile;
}

export function overlay(
  ctx: CanvasRenderingContext2D,
  frame: Projection,
  tile: HTMLCanvasElement | undefined,
  y: number,
  radius: number,
  opacity: number,
  well: boolean,
) {
  const at = (x: number, z: number) => frame.project({ x, y, z });
  const o = at(0, 0);
  const x = at(1, 0);
  const z = at(0, 1);
  ctx.save();
  ctx.transform(x.x - o.x, x.y - o.y, z.x - o.x, z.y - o.y, o.x, o.y);
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, 2 * Math.PI);

  if (well) {
    // When all six infusions are visible, their readings share one ceramic ground.
    const shade = ctx.createLinearGradient(-165, -49, 159, 72);
    shade.addColorStop(0, '#dcc0a1');
    shade.addColorStop(0.25, '#f5e6d3');
    shade.addColorStop(0.5, '#eddbc5');
    shade.addColorStop(0.75, '#e6ceae');
    shade.addColorStop(1, '#d3ac83');
    ctx.globalCompositeOperation = 'destination-over';
    ctx.globalAlpha = opacity * 0.92;
    ctx.fillStyle = shade;
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }

  if (tile) {
    ctx.clip();
    ctx.rotate(0.007 * y * frame.lift);
    ctx.globalAlpha = well ? opacity ** 1.5 : opacity;
    ctx.drawImage(tile, -188, -188, 376, 376);
  }

  ctx.restore();
}

let glaze: Promise<HTMLCanvasElement> | undefined;
async function loadGlaze() {
  const image = new Image();
  image.src = source;
  await image.decode();
  return enamel(image);
}

// Keep the pigment visible while decoding or when the artwork is unavailable.
export function useGlaze(enabled: boolean) {
  const [tile, setTile] = useState<HTMLCanvasElement>();
  useEffect(() => {
    if (!enabled) return;

    let active = true;
    const pending = (glaze ??= loadGlaze());
    void pending
      .then((image) => {
        if (active) setTile(image);
      })
      .catch(() => {
        if (glaze === pending) glaze = undefined;
      });
    return () => {
      active = false;
    };
  }, [enabled]);
  return tile;
}
