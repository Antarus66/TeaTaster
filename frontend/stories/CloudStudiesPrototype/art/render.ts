import { rgb } from 'd3';
import { tokens } from '@/design-system/tokens';
import type { Vertex } from '@/shared/models/profile';
import type { Camera } from '@/design-system/profile/projection/projection';
import { dot, paintPlan, pigments } from '@stories/CloudStudiesPrototype/art/ink';
import type { Billow } from '@stories/CloudStudiesPrototype/art/clouds';
import type { Mark } from '@stories/CloudStudiesPrototype/model';

export const start: Camera = { azimuth: -0.81, tilt: 0.235, zoom: 1 };
export const width = 520;
export const height = 594;
export const paperSize = 988;

export function frame(camera: Camera, tower: boolean) {
  const turn = tower ? camera.azimuth : 0;
  const tilt = tower ? camera.tilt : Math.PI / 2;
  const c = Math.cos(turn);
  const s = Math.sin(turn);
  const u = Math.sin(tilt);
  const v = Math.cos(tilt);
  const k = tower ? Math.min(1, 561 / (425 * v + 429 * u + 56)) * camera.zoom : camera.zoom;
  const left = width / 2;
  const top = height / 2 + (tower ? k * (212.5 * v - 29 * u + 6) : 0);
  function at(p: Vertex) {
    const radial = p.z * c - p.x * s;
    return {
      x: left + k * (p.x * c + p.z * s),
      y: top + k * (radial * u - p.y * v),
      depth: k * (radial * v + p.y * u),
    };
  }
  const r = (k * (tower ? 237 : 256)) / 494;
  return {
    at,
    k,
    left,
    top,
    transform: 'matrix(' + [r * c, -r * u * s, r * s, r * u * c, left, top].join(',') + ')',
  };
}
type Frame = ReturnType<typeof frame>;

// Orthographic ray / sphere intersections. Accumulate the front of the solid
// union, gently rounding seams where two neighbouring volumes meet.
function relief(ctx: CanvasRenderingContext2D, view: Frame, solid: Billow[], scale: number) {
  const { width: w, height: h } = ctx.canvas;
  const depth = new Float32Array(w * h).fill(-1e5);
  const pigmentIds = new Uint16Array(w * h);
  const colors = Array.from(new Set(solid.map((p) => p.color)));
  const dyes = colors.map((c) => rgb(c));
  const size = scale * view.k;
  const joint = 9 * size;

  for (const ball of solid) {
    const at = view.at(ball);
    const x = at.x * scale;
    const y = at.y * scale;
    const z = at.depth * scale;
    const r = ball.r * size;
    const color = colors.indexOf(ball.color);
    const from = Math.max(1, Math.ceil(y - r));
    const to = Math.min(h - 2, Math.floor(y + r));

    for (let j = from; j <= to; j++) {
      const radius2 = r * r - (j - y) ** 2;
      const half = Math.sqrt(radius2);
      const end = Math.min(w - 2, Math.floor(x + half));

      for (let i = Math.max(1, Math.ceil(x - half)); i <= end; i++) {
        const d = z + Math.sqrt(Math.max(0, radius2 - (i - x) ** 2));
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
  const image = ctx.createImageData(w, h);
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

type Drawing = {
  points: Mark[];
  solid: Billow[];
  view: Frame;
  tower: boolean;
  draft: boolean;
};
export function draw(canvas: HTMLCanvasElement, { points, solid, view, tower, draft }: Drawing) {
  const ctx = canvas.getContext('2d');

  if (!ctx) return;

  const scale = draft ? 1 : 2;
  canvas.width = width * scale;
  canvas.height = height * scale;

  if (tower) relief(ctx, view, solid, scale);

  ctx.scale(scale, scale);

  if (!tower) {
    ctx.save();
    ctx.translate(view.left, view.top);
    ctx.scale(view.k, view.k);
    paintPlan(ctx, points);
    ctx.restore();
  }

  for (const p of points) {
    const { x, y } = view.at(p);
    dot(ctx, x, y, p, (tower ? 4.3 : 5.1) * view.k);
  }
}
