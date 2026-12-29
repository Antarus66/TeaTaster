import { rgb } from 'd3';
import { tokens } from '@/design-system/tokens';
import type { Projection } from '@/design-system/profile/projection/projection';
import { pigments } from '@/design-system/wheels/designs/CloudyMountains/profile/ink';
import {
  layers,
  type CreateRelief,
} from '@/design-system/wheels/designs/CloudyMountains/profile/model';
import {
  clouds,
  type Billow,
} from '@/design-system/wheels/designs/CloudyMountains/profile/volume/clouds';

function buffer(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (!ctx) throw Error('Cloud surface unavailable');

  return {
    ctx,
    depth: new Float32Array(width * height),
    pigmentIds: new Uint16Array(width * height),
    image: ctx.createImageData(width, height),
  };
}

type BufferSet = ReturnType<typeof buffer>;
// Orthographic ray / ellipsoid intersections. Accumulate the front of the solid
// union, gently rounding seams where two neighbouring volumes meet.
function relief(
  buffers: BufferSet,
  view: Projection,
  solid: Billow[],
  scale: number,
  draft: boolean,
) {
  const { ctx, image, depth, pigmentIds } = buffers;
  const { cosine, sine, rise, tilt } = view.basis;
  const { width: w, height: h } = ctx.canvas;
  depth.fill(-1e5);
  image.data.fill(0);
  const colors = Array.from(new Set(solid.map((p) => p.color)));
  const dyes = colors.map((c) => rgb(c));
  const size = scale * view.scale;
  // Compress only the world vertical axis on long tastings. At an oblique
  // angle each projected ellipse has a sloping midplane along the view ray.
  const compression = solid[0].compression;
  const vertical = Math.hypot(tilt, compression * rise);
  const slope = ((1 - compression ** 2) * rise * tilt) / vertical ** 2;
  const thickness = compression / vertical;
  const joint = 9 * size * thickness;

  for (const ball of solid) {
    if (draft && ball.r * size < 0.7) continue;

    const at = view.project(ball);
    const x = at.x * scale;
    const y = at.y * scale;
    const z = ((ball.z * cosine - ball.x * sine) * rise + ball.y * tilt) * size;
    const r = ball.r * size;
    const color = colors.indexOf(ball.color);
    const from = Math.max(1, Math.ceil(y - r * vertical));
    const to = Math.min(h - 2, Math.floor(y + r * vertical));

    for (let j = from; j <= to; j++) {
      const radius2 = r * r - ((j - y) / vertical) ** 2;
      const middle = z + (j - y) * slope;
      const half = Math.sqrt(radius2);
      const end = Math.min(w - 2, Math.floor(x + half));

      for (let i = Math.max(1, Math.ceil(x - half)); i <= end; i++) {
        const d = middle + thickness * Math.sqrt(Math.max(0, radius2 - (i - x) ** 2));
        const idx = j * w + i;
        const old = depth[idx];

        if (d > old) pigmentIds[idx] = color;

        const overlap = Math.max(0, joint - Math.abs(old - d));
        depth[idx] = Math.max(d, old) + (overlap * overlap) / (4 * joint);
      }
    }
  }

  const [ink, shade, wash] = pigments.map((c) => rgb(c));
  const paper = rgb(tokens.color.panel);

  const pixels = image.data;
  const far = Math.max(2, Math.round(6 * size));
  const edge = Math.max(1, Math.round(0.92 * scale));
  const clamp = (n: number) => Math.max(0, Math.min(1, n));

  for (let j = 1; j < h - 1; j++) {
    for (let i = 1; i < w - 1; i++) {
      const id = j * w + i;
      const d = depth[id];

      if (d < -1e4) continue;

      const dx = (depth[id + 1] - depth[id - 1]) * 0.5;
      const dy = (depth[id + w] - depth[id - w]) * 0.5;
      const length = Math.hypot(dx, dy, 1);
      const light = (0.39 * dx + 0.72 * dy + 0.57) / length;
      const cutoff = 3.55 * edge;
      const silhouette =
        Math.min(depth[id - edge], depth[id + edge], depth[id - edge * w], depth[id + edge * w]) <
        d - cutoff;
      const border =
        Math.min(
          depth[id - 2 * edge],
          depth[id + 2 * edge],
          depth[id - 2 * edge * w],
          depth[id + 2 * edge * w],
        ) <
        d - 1.42 * cutoff;
      const occlusion =
        clamp(((depth[id - w * far] ?? d) - d) / (15 * size)) * 0.34 +
        clamp(((depth[id - far] ?? d) - d) / (14 * size)) * 0.13;
      const grain =
        (((i * 1973 + j * 9277 + i * j * 26699) ^ ((i + j * 7) << 9)) & 255) / 255 - 0.5;
      const bloom = 0.03 * Math.sin(j / 11 + Math.sin(i / 15)) + 0.023 * Math.sin((i + 2 * j) / 5);
      const tone = clamp(0.42 + 0.48 * light - occlusion + 0.067 * grain + bloom);
      // A broken double contour on the shaded side mimics the repeated
      // brush line in the plan. It follows the normals, not the screen edge.
      const band = 0.5 + 0.5 * light;
      const line =
        clamp(1 - Math.abs(band - 0.39) * 22) + 0.58 * clamp(1 - Math.abs(band - 0.51) * 34);
      const glint = clamp(1 - Math.abs(band - 0.45) * 19);
      const pigment = dyes[pigmentIds[id]];
      const dye = 0.34;
      const stroke = 0.61;

      for (let channel = 0; channel < 3; channel++) {
        const key = channel === 0 ? 'r' : channel === 1 ? 'g' : 'b';
        const tint = wash[key] * (1 - dye) + pigment[key] * dye;
        const middle = shade[key] * 0.76 + pigment[key] * 0.24;
        const luminosity =
          tone < 0.42
            ? middle + ((tint - middle) * tone) / 0.42
            : tint + ((paper[key] - tint) * (tone - 0.42)) / 0.58;
        const shaded =
          luminosity +
          (ink[key] - luminosity) * line * 0.52 +
          (paper[key] - luminosity) * glint * 0.7;
        const value = silhouette
          ? ink[key] * stroke + luminosity * (1 - stroke)
          : border
            ? paper[key] * 0.74 + luminosity * 0.26
            : shaded;
        pixels[id * 4 + channel] = value + grain * 14;
      }

      pixels[id * 4 + 3] = 244;
    }
  }

  ctx.putImageData(image, 0, 0);
}

// A renderer belongs to one scene and one immutable model. Only its projected
// pixels change on orbit. Keep a second, smaller buffer for gestures.
export const createRelief: CreateRelief = (model, labels, selection) => {
  const banks = layers(model, labels, { kind: 'all' });
  const selected = selection.kind === 'all';
  const focused = selected ? banks : layers(model, labels, selection);
  const main = clouds(focused);
  const rest = selected
    ? []
    : clouds(
        banks.map((bank, i) => ({
          ...bank,
          points: bank.points.filter((p) => !focused[i].points.some((q) => q.id === p.id)),
        })),
      );
  let full: BufferSet | undefined;
  let quick: BufferSet | undefined;
  let previous = '';
  return (ctx, frame, draft) => {
    if (!main.length) return;

    const { width, height, scale, cx, cy, basis } = frame;
    const limit = draft ? 360 : 1000;
    const density = Math.min(
      draft ? 1 : 2,
      limit / Math.max(width, height),
      Math.sqrt(10000 / (main.length + rest.length)) / scale,
    );
    const w = Math.max(1, Math.round(width * density));
    const h = Math.max(1, Math.round(height * density));
    let target = draft ? quick : full;
    const key = [draft, w, h, scale, cx, cy, basis.cosine, basis.sine, basis.tilt, density].join(
      '/',
    );

    if (!target || target.ctx.canvas.width !== w || target.ctx.canvas.height !== h) {
      target = buffer(w, h);

      if (draft) quick = target;
      else full = target;

      previous = '';
    }

    function composite(surface: BufferSet, solid: Billow[], alpha: number) {
      if (!solid.length) return;

      if (rest.length || key !== previous) relief(surface, frame, solid, density, draft);

      ctx.globalAlpha = alpha * frame.lift;
      ctx.drawImage(surface.ctx.canvas, 0, 0, w / density, h / density);
    }
    ctx.save();
    try {
      composite(target, rest, 0.18);
      composite(target, main, 1);
      previous = key;
    } finally {
      ctx.restore();
    }
  };
};
