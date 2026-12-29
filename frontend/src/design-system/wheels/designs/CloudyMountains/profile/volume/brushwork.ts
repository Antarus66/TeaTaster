import { tokens } from '@/design-system/tokens';
import { pigments, paintCrests } from '@/design-system/wheels/designs/CloudyMountains/profile/ink';
import { crowns, type Layer } from '@/design-system/wheels/designs/CloudyMountains/profile/model';
import type { Projection } from '@/design-system/profile/projection/projection';
import { planeSpacing } from '@/design-system/wheels/designs/CloudyMountains/profile/volume/clouds';
import { turn } from '@/shared/models/profile';

const width = 360;
const height = 144;
const resolution = 2;

function paper(w: number, h: number) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (!ctx) throw Error('Cloud brushwork unavailable');

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  return ctx;
}

// Join the ink contours at both ends so the wash wraps around the body.
// Sampling this strip changes only the pigment inside the depth mask.
function paintStrip() {
  const ctx = paper(width * resolution, height * resolution);
  const [ink, shade, mist] = pigments;
  const { panel } = tokens.color;
  ctx.scale(resolution, resolution);
  const wash = ctx.createLinearGradient(0, 0, 0, height);
  wash.addColorStop(0, panel);
  wash.addColorStop(0.38, mist);
  wash.addColorStop(0.66, shade);
  wash.addColorStop(1, ink);
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, width, height);

  // The wash runs under a dark edge and a narrower return in pale ink.
  function roll(path: string, light: string, dark: string, weight: number) {
    const arc = new Path2D(path);
    const fill = new Path2D(path + ' L360 145 H0 Z');
    const shadow = ctx.createLinearGradient(0, 25, 0, 135);
    shadow.addColorStop(0, light);
    shadow.addColorStop(1, dark);
    ctx.fillStyle = shadow;
    ctx.fill(fill);
    ctx.strokeStyle = panel;
    ctx.lineWidth = 4.25 * weight;
    ctx.stroke(arc);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.7 * weight;
    ctx.stroke(arc);
  }

  roll(
    'M0 64 C34 64 28 33 65 34 C83 18 132 26 136 47 C141 72 102 81 91 61 C84 46 109 40 114 52 Q117 61 107 60 C120 65 127 49 111 42 C78 31 63 72 102 82 C144 93 164 49 191 52 C195 31 234 28 245 39 C260 20 315 28 316 52 C323 67 339 64 360 64',
    mist,
    ink,
    1,
  );
  roll(
    'M0 92 C27 92 40 64 21 69 C10 75 26 81 25 74 C34 82 1 88 10 69 C24 45 63 67 60 89 C58 109 89 107 109 101 C135 101 164 71 191 79 C192 57 222 42 244 55 C272 42 294 66 284 79 C275 95 241 88 250 73 C255 65 270 70 263 76 Q279 64 257 63 C230 63 228 100 273 99 Q305 102 314 86 Q338 92 360 92',
    panel,
    shade,
    0.85,
  );
  roll(
    'M0 110 Q28 110 42 99 C72 125 123 117 152 101 C160 93 187 92 197 99 C216 89 232 105 241 108 C256 120 316 117 328 103 Q342 110 360 110',
    mist,
    ink,
    0.56,
  );

  return ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height);
}

// Allow room for the shoulders beyond a maximum-strength observation.
const extent = 208;
function crests(bank: Layer, side: number) {
  const ctx = paper(side, side);
  ctx.translate(side / 2, side / 2);
  ctx.scale(side / (2 * extent), side / (2 * extent));
  ctx.fillStyle = pigments[2];
  ctx.fillRect(-extent, -extent, extent * 2, extent * 2);
  paintCrests(ctx, crowns(bank.points), 1.65);
  return ctx.getImageData(0, 0, side, side).data;
}

type Camera = Pick<Projection, 'basis' | 'scale' | 'cx' | 'cy'>;

// Invert the orthographic projection at the front intersection of each ray.
// The cap uses the wheel's x/z plane. The sides use bearing and local height.
export function surfacePoint(view: Camera, scale: number) {
  const { cosine, sine, tilt, rise } = view.basis;
  const size = view.scale * scale;

  return (i: number, j: number, depth: number) => {
    const x = (i - view.cx * scale) / size;
    const y = (j - view.cy * scale) / size;
    const forward = y * tilt + (depth * rise) / size;
    return {
      x: x * cosine - forward * sine,
      y: (depth * tilt) / size - y * rise,
      z: x * sine + forward * cosine,
    };
  };
}

export function brushwork(banks: readonly Layer[]) {
  // Bound the combined crown maps to one megapixel, including long tastings.
  const count = banks.filter((bank) => bank.points.length).length;
  const side = Math.min(2 * extent, Math.floor(1024 / Math.sqrt(Math.max(1, count))));
  const density = side / (2 * extent);
  const strip = paintStrip();
  const stretch = Math.max(1, 85 / planeSpacing(banks));
  // Stagger the washes without changing the bearing of a measured crest.
  const bands = banks.map((bank, i) => ({
    center: bank.height,
    repeats: bank.points.some((p) => p.radius > 105) ? 2 : 1,
    phase: i * ((3 - Math.sqrt(5)) / 2),
    top: bank.points.length ? crests(bank, side) : undefined,
  }));

  return (view: Camera, scale: number) => {
    const pointAt = surfacePoint(view, scale);

    return (i: number, j: number, depth: number, index: number) => {
      const band = bands[index];
      const p = pointAt(i, j, depth);
      const up = (p.y - band.center) * stretch;
      const u = (Math.atan2(p.x, -p.z) / turn) * band.repeats + band.phase;
      const col = Math.floor((u - Math.floor(u)) * strip.width);
      const v = 0.56 - up / 96;
      const row = Math.min(strip.height - 1, Math.max(0, Math.floor(v * strip.height)));
      const tx = Math.floor((p.x + extent) * density);
      const tz = Math.floor((p.z + extent) * density);
      return {
        sides: strip.data,
        edge: (row * strip.width + col) * 4,
        top: band.top,
        crest: (tz * side + tx) * 4,
        mix: Math.min(1, Math.max(0, (up - 10) / 15)),
      };
    };
  };
}
