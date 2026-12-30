import { useEffect, useState } from 'react';
import painting from '@/design-system/wheels/designs/Shino/wheel/Shino/paintings.png';

export const sheet = typeof painting === 'string' ? painting : painting.src;

// The clear sky above the bridge occupies (1028,842)–(1246,1014) on the sheet.
// Turn overlapping pieces of it to extend the glaze without stretching the cracks.
const edge = 144;
const overlap = 12;
const size = edge * 3;
const pieces = [
  [1034, 850, 1],
  [1087, 842, 3],
  [1028, 858, 2],
  [1060, 856, 2],
  [1036, 845, 0],
  [1082, 852, 1],
  [1040, 842, 3],
  [1028, 855, 1],
  [1068, 858, 0],
];

function square(width: number) {
  const tile = document.createElement('canvas');
  tile.width = tile.height = width;
  return tile.getContext('2d')!;
}

function porcelain(image: HTMLImageElement) {
  const sample = edge + overlap;
  const patch = square(sample);
  const tile = square(size);
  const result = tile.createImageData(size, size);
  const pixels = new Float32Array(size * size * 4);
  // Opposite edges overlap too, so both the SVG pattern and the cup wrap cleanly.
  const weight = (i: number) => Math.min(i + 0.5, sample - i - 0.5, overlap) / overlap;
  pieces.forEach(([left, top, turns], i) => {
    patch.save();
    patch.translate(sample / 2, sample / 2);
    patch.rotate((turns * Math.PI) / 2);
    patch.drawImage(image, left, top, sample, sample, -sample / 2, -sample / 2, sample, sample);
    patch.restore();
    const raw = patch.getImageData(0, 0, sample, sample).data;
    const x0 = (i % 3) * edge;
    const y0 = Math.floor(i / 3) * edge;

    for (let y = 0; y < sample; y++) {
      for (let x = 0; x < sample; x++) {
        const gain = weight(x) * weight(y);
        const dst = (((y0 + y) % size) * size + ((x0 + x) % size)) * 4;
        const src = (y * sample + x) * 4;

        for (let c = 0; c < 4; c++) pixels[dst + c] += raw[src + c] * gain;
      }
    }
  });
  result.data.set(pixels);
  tile.putImageData(result, 0, 0);
  return tile.canvas;
}

// Retain just local hairlines for the coloured bands. Flat clay contributes no ink.
function hairlines(tile: HTMLCanvasElement) {
  const ctx = square(size);
  const relief = ctx.createImageData(size, size);
  const raw = tile.getContext('2d')!.getImageData(0, 0, size, size).data;
  const at = (x: number, y: number) =>
    raw[4 * (((y + size) % size) * size + ((x + size) % size)) + 1];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const near = (at(x - 3, y) + at(x + 3, y) + at(x, y - 3) + at(x, y + 3)) / 4;
      const depth = near - at(x, y);
      const index = (y * size + x) * 4;

      if (depth > 2) {
        relief.data[index + 3] = Math.min(46, (depth - 2) * 2.45);
      } else if (depth < -2) {
        relief.data.fill(255, index, index + 3);
        relief.data[index + 3] = Math.min(52, (-depth - 2) * 4);
      }
    }
  }

  ctx.putImageData(relief, 0, 0);
  return ctx.canvas.toDataURL();
}

async function decode() {
  const image = new Image();
  image.src = sheet;
  await image.decode();
  const tile = porcelain(image);
  return { tile, cracks: hairlines(tile) };
}

type Enamel = { tile: HTMLCanvasElement; cracks: string };
let pending: Promise<Enamel | undefined> | undefined;
export function loadEnamel() {
  return (pending ??= decode().catch(() => {
    pending = undefined;
    return undefined;
  }));
}

export function useEnamel(enabled: boolean) {
  const [finish, setFinish] = useState<Enamel>();
  useEffect(() => {
    if (!enabled) return;

    let active = true;
    void loadEnamel().then((value) => {
      if (active) setFinish(value);
    });
    return () => {
      active = false;
    };
  }, [enabled]);
  return finish;
}
