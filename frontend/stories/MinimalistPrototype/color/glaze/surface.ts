import { rgb } from 'd3';
import { positions, type Position } from '@stories/MinimalistPrototype/model';
import { botanical } from '@stories/MinimalistPrototype/color/preview/botanical';

export type Finish = 'Pearl' | 'Confluence' | 'Celadon' | 'Sancai';
// Position of the inner reflection along the wall, measured from the well.
export const baseHighlight = 0.074;
type Color = readonly [number, number, number];
type Point = { a: number; t: number; flow: number; light: number; ripple: number };
const { sin, cos, exp, PI } = Math;

function components(color: string): Color {
  const { r, g, b } = rgb(color);
  return [r, g, b];
}
const ivory: Color = [255, 249, 230];
const cream: Color = [255, 253, 246];
const jade: Color = [110, 177, 154];
const sky: Color = [147, 179, 198];
const amber: Color = [213, 151, 66];
const light = components(botanical.silk);
export type GlazeLayout = { rim: number; well: number; families: Position[] };
type Field = { edge: number; wash: Color };
function pigments(layout: Position[]): Field[] {
  return layout.map((p) => ({
    edge: ((p.angle - p.span / 2) * PI) / 180,
    wash: components(botanical.pigment(p.family)),
  }));
}
const original = pigments(positions('notes'));
const tau = 2 * PI;

function clamp(x: number) {
  return Math.max(0, Math.min(x, 1));
}
function smooth(x: number) {
  const k = clamp(x);
  return k * k * (3 - 2 * k);
}
function bell(x: number, width: number) {
  return exp(-((x / width) ** 2));
}
function mix(x: Color, y: Color, factor: number): Color {
  const f = clamp(factor);
  return [x[0] + (y[0] - x[0]) * f, x[1] + (y[1] - x[1]) * f, x[2] + (y[2] - x[2]) * f];
}

// Hold every family at its true angle at the lip. Only the glaze, never the
// labels or targets, can cross a family boundary lower down the bowl.
function wash(angle: number, blur: number, fields = original): Color {
  const first = fields[0].edge;
  const a = first + ((angle - first + tau) % tau);
  const n = fields.length;
  let i = 0;

  while (i + 1 < n && fields[i + 1].edge < a) i++;

  const current = fields[i];
  const next = fields[(i + 1) % n];
  const left = a - current.edge;
  const right = (i + 1 === n ? first + tau : next.edge) - a;
  const near = left < right ? fields[(i + n - 1) % n] : next;
  return mix(current.wash, near.wash, 0.5 * smooth(1 - Math.min(left, right) / blur));
}

// A soft pink-green overtone crosses the light on the bowl, independently
// of the hue assigned to each sector. The highlight is deliberately off axis.
function pearl({ a, t, flow, light: lit }: Point): Color {
  const base = wash(a + 0.024 * flow * (1 - t), 0.015 + 0.15 * (1 - t) ** 2);
  const phase = 11 * t + 2.8 * sin(a - 0.8) + 0.38 * flow;
  const blush = mix([238, 166, 185], [119, 197, 173], 0.5 + 0.5 * cos(phase));
  const nacre = mix(blush, [141, 173, 228], 0.48 + 0.48 * sin(phase));
  const film = mix(cream, nacre, 0.5 + 0.23 * cos(3 * a - t * 8));
  const ray = t - 0.38 - 0.16 * cos(a + 0.5);
  const shine = bell(ray, 0.126) * (0.54 + 0.32 * lit) + 0.34 * bell(ray + 0.12, 0.038) * lit ** 6;
  return mix(mix(film, base, 0.13 + 0.76 * t ** 2), cream, shine);
}

// Pigment from neighboring sectors mixes at the well. Different depths of
// the same sweep overlap, leaving streaks of exposed ivory between colors.
function confluence({ a, t, flow, ripple }: Point, fields: Field[]): Color {
  const turn = t + 0.08 * flow + 0.015 * ripple;
  const inner = smooth(1 - turn * 2.35);
  const bend = (0.52 + 0.09 * sin(5 * a)) * inner;
  const current = wash(a - bend, 0.02 + 0.04 * inner, fields);
  const next = wash(a + 0.024 * flow + 0.2 * inner, 0.07, fields);
  const trace = 12 * turn + 1.65 * sin(7 * a - 5 * turn) + 0.4 * flow;
  const swirl = mix(current, next, (0.5 + 0.48 * cos(trace)) * smooth(1 - t * 2.5));
  const rim = mix(light, swirl, 0.36 + 0.52 * t + 0.57 * inner);
  const thread = bell(sin(trace + 0.4), 0.23) * 0.45;
  return mix(rim, cream, (thread + 0.13 * sin(3 * trace)) * smooth(1 - t * 2.2));
}

function celadon({ a, t, flow, light: lit }: Point): Color {
  const ground = mix(light, wash(a, 0.052), 0.32 + 0.55 * t);
  const jadePool = mix(jade, sky, 0.29 + 0.2 * sin(3 * a) + 0.06 * flow);
  const valley = 0.116 + 0.021 * sin(4 * a) + 0.012 * flow;
  const glaze = mix(ground, jadePool, 0.94 * exp(-3.8 * t) + 0.22 * bell(t - valley, 0.085));
  const gloss = 0.43 * bell(t - 0.48 + 0.095 * lit, 0.19) + 0.22 * bell(t - valley - 0.087, 0.017);
  return mix(glaze, cream, gloss);
}

// Three flowing colors over cream, drawn with unequal lengths and soft
// edges like the splashed decoration on Tang sancai trays.
function sancai({ a, t, flow, ripple }: Point): Color {
  const wave = 0.53 * sin(13 * a + 0.75 * flow) + 0.28 * cos(23 * a + 0.6 * t) + 0.19 * ripple;
  const seam = t - 0.28 - 0.23 * wave - 0.062 * flow;
  const glaze = mix(jade, amber, smooth(0.5 + sin(6 * a + flow * 0.72)));
  const pool = mix(glaze, sky, 0.8 * smooth(sin(4 * a + 1.35)));
  const field = mix(ivory, wash(a - 0.1 * flow * (1 - t), 0.04), 0.39 + 0.48 * t);
  const trail = mix(field, pool, 0.9 * smooth(0.47 - seam * 5));
  return mix(trail, cream, 0.42 * bell(seam - 0.09, 0.042) + 0.11 * wave);
}

const finishes = { Pearl: pearl, Confluence: confluence, Celadon: celadon, Sancai: sancai };
function shade(finish: Finish, a: number, t: number, fields: Field[]): Color {
  const flow = 0.52 * sin(5 * a + 4 * t) + 0.35 * cos(9 * a - 2 * t) + 0.23 * sin(17 * a + 6 * t);
  const ripple =
    0.58 * sin(35 * a + 6 * flow) + 0.32 * cos(61 * a - 4 * t) + 0.1 * sin(103 * a + 3 * flow);
  const lit = cos(a + 0.91);
  const body = finishes[finish]({ a, t, flow, light: lit, ripple }, fields);
  const depth = 0.15 * bell(t - 0.024, 0.053) + 0.13 * bell(t - 0.957, 0.062) + 0.038 * lit;
  const shadow = mix(body, [75, 69, 55], depth);
  const reflection =
    0.56 * bell(t - 0.985, 0.012) + 0.37 * bell(t - baseHighlight, 0.015) * lit ** 4;
  const glint = bell(t - 0.875 + 0.022 * cos(3 * a), 0.018) * Math.max(0, -lit) ** 22;
  return mix(
    shadow,
    cream,
    reflection + 0.13 * bell(t - 0.68, 0.21) * Math.max(0, -lit) + 0.46 * glint,
  );
}

// A circular current pulls a sheet of pigment around a point, fading out
// smoothly so the outer glaze meets the undisturbed rim.
function eddy(x: number, y: number, cx: number, cy: number, radius: number, turn: number) {
  const u = x - cx;
  const v = y - cy;
  const phase = turn * exp(-(u * u + v * v) / (radius * radius));
  const c = cos(phase);
  const s = sin(phase);
  return [cx + u * c - v * s, cy + u * s + v * c];
}

function inkPool(a: number, r: number, fields: Field[]): Color {
  const x = r * sin(a);
  const y = -r * cos(a);
  const pull = smooth((1 - r) * 3.2);
  const [u, v] = eddy(x, y, 0.085, -0.046, 0.595, 4.27 * pull);
  const [p, q] = eddy(u, v, -0.39, 0.16, 0.31, -3.1 * pull);
  const [i, j] = eddy(p, q, 0.26, 0.36, 0.33, 2.45 * pull);
  const fold =
    0.1 * sin(6 * i + 3 * j) +
    0.042 * sin(11 * j - 5 * i) +
    0.015 * sin(22 * i + 13 * j) +
    0.007 * sin(47 * j + 18 * i);
  const band = 0.77 * i - 0.46 * j + fold;
  const shell = 0.51 * i + 0.65 * j + 0.09 * cos(7 * band);
  const lake = mix([64, 118, 116], [135, 180, 158], smooth(0.5 + shell));
  const clay = mix([184, 105, 78], [227, 182, 106], smooth(0.6 + shell * 1.6));
  const copper = mix(lake, clay, smooth(0.5 + band * 3.4));
  const blossom = mix([162, 85, 70], [217, 150, 137], smooth(0.4 + band));
  const tint = mix(copper, blossom, 0.55 * smooth(0.6 + band * 3) * bell(shell + 0.38, 0.15));
  const cloud = mix(tint, ivory, 0.61 * bell(band, 0.185) + 0.24 * bell(shell + 0.4, 0.14));
  const vein = band + 0.035 * sin(12 * shell + 3 * band);
  const lightThread = 0.62 * bell(vein - 0.045, 0.018) + 0.36 * bell(vein + 0.09, 0.052);
  const trace = 0.34 * bell(vein + 0.27, 0.012) + 0.42 * bell(vein - 0.32, 0.022);
  const wisp =
    0.2 * bell(vein - 0.15, 0.007) +
    0.29 * bell(vein + 0.12, 0.009) +
    0.24 * bell(vein + 0.245, 0.034);
  const dragged = mix(cloud, [40, 89, 87], 0.27 * bell(vein + 0.21, 0.035));
  const line =
    0.048 * cos(58 * vein + 1.6 * sin(8 * shell)) + 0.032 * cos(121 * vein + 4 * sin(8 * shell));
  const pigment = mix(dragged, cream, lightThread + trace + wisp + line);
  const drift = Math.atan2(i, -j);
  const carried = wash(drift - 0.23 + 0.12 * sin(6 * shell), 0.11, fields);
  const body = mix(carried, pigment, 0.98 * smooth((1.065 - r + 0.075 * cos(8 * shell)) * 1.59));
  const edge = shade('Confluence', a - 0.265 * pull, 0, fields);
  return mix(edge, body, smooth((1 - r) * (3.1 + 0.55 * sin(6 * a))));
}

// Keep the full glaze under the detail panel so reopening the pool needs
// only a clip change. Selection, text and focus remain vector elements.
export function paintBowl(finish: Finish, compact: boolean, hasPool = false, layout?: GlazeLayout) {
  const canvas = document.createElement('canvas');
  const size = compact ? 544 : 944;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (!ctx) return '';

  const pixels = ctx.createImageData(size, size);
  const inside = layout ? layout.well / layout.rim : compact ? 171 / 425 : 224 / 414;
  const fields = layout ? pigments(layout.families) : original;

  for (let row = 0; row < size; row++) {
    const y = ((row + 0.5) * 2) / size - 1;

    for (let col = 0; col < size; col++) {
      const x = ((col + 0.5) * 2) / size - 1;
      const r = Math.sqrt(x * x + y * y);

      if (r > 1.006 || (!hasPool && r < inside - 0.006)) continue;

      const t = clamp((r - inside) / (1 - inside));
      const a = Math.atan2(x, -y);
      const color =
        hasPool && r < inside ? inkPool(a, r / inside, fields) : shade(finish, a, t, fields);
      const i = (row * size + col) * 4;
      pixels.data[i] = color[0];
      pixels.data[i + 1] = color[1];
      pixels.data[i + 2] = color[2];
      pixels.data[i + 3] = 255;
    }
  }

  ctx.putImageData(pixels, 0, 0);
  return canvas.toDataURL();
}
