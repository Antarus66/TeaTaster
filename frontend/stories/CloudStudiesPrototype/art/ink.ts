import { interpolateRgb } from 'd3';
import { maxRadius, mix, turn } from '@/shared/models/profile';
import { tokens } from '@/design-system/tokens';
import { crowns, type Mark } from '@stories/CloudStudiesPrototype/model';

type Pen = CanvasRenderingContext2D;
type XY = { x: number; y: number };
const { ink, paper, panel, star } = tokens.color;
// Illustration pigments only. The measured dots always use the source colour.
export const pigments = ['#253f4c', '#51797e', '#92a8a0'] as const;
const xy = (a: number, r: number) => ({ x: r * Math.sin(a), y: -r * Math.cos(a) });
const lerp = (a: XY, b: XY, t: number) => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) });
const between = (a: string, b: string, t: number) => interpolateRgb(a, b)(t);
const trace = (ctx: Pen, pts: XY[]) => {
  ctx.beginPath();

  for (const p of pts) ctx.lineTo(p.x, p.y);
};
function stroke(ctx: Pen, color: string, width: number, alpha = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.globalAlpha = alpha;
  ctx.stroke();
}
function fill(ctx: Pen, color: string | CanvasGradient, alpha: number) {
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  ctx.fill();
}

function spiral(
  ctx: Pen,
  x: number,
  y: number,
  r: number,
  start: number,
  dir: number,
  paint: string,
  width: number,
) {
  const points = Array.from({ length: 68 }, (_, i) => {
    const t = i / 67;
    const a = start + dir * t * turn * 1.14;
    const size = r * (1 - 0.94 * t);
    return { x: x + size * Math.cos(a), y: y + size * Math.sin(a) };
  });
  trace(ctx, points);
  stroke(ctx, panel, width * 2.7, 0.64);
  stroke(ctx, paint, width, 0.88);
}

// The crown turns back into itself, as in the right-hand vapour diagrams of
// the Dunhuang scroll Or.8210/S.3326. The open tail follows the tasting ray.
function plume(
  ctx: Pen,
  origin: XY,
  rotation: number,
  size: number,
  tint: string,
  outline: string,
  flip: number,
) {
  ctx.save();
  ctx.translate(origin.x, origin.y);
  ctx.rotate(rotation);
  ctx.scale(size * flip, size);
  const nib = 0.95 / size;
  const g = ctx.createLinearGradient(-0.52, -1, 0, 1.55);
  g.addColorStop(0, between(panel, tint, 0.08));
  g.addColorStop(0.45, between(panel, tint, 0.32));
  g.addColorStop(0.89, between(tint, outline, 0.24));
  g.addColorStop(1, paper);
  ctx.beginPath();
  ctx.moveTo(-0.45, 1.67);
  ctx.bezierCurveTo(0.12, 1.03, -0.33, 1.08, -0.57, 0.82);
  ctx.bezierCurveTo(-0.88, 0.84, -1.02, 0.58, -1.01, 0.39);
  ctx.bezierCurveTo(-1.43, 0.2, -1.26, -0.34, -0.99, -0.39);
  ctx.bezierCurveTo(-1.05, -0.76, -0.62, -0.9, -0.47, -0.81);
  ctx.bezierCurveTo(-0.27, -1.28, 0.45, -1.18, 0.52, -0.72);
  ctx.bezierCurveTo(0.92, -0.81, 1.09, -0.46, 1.03, -0.28);
  ctx.bezierCurveTo(1.5, -0.05, 1.25, 0.64, 0.84, 0.55);
  ctx.bezierCurveTo(0.63, 1.08, 0.12, 0.58, 0.21, 0.24);
  ctx.bezierCurveTo(0.27, 0.58, 0.72, 0.44, 0.67, 0.16);
  ctx.bezierCurveTo(0.6, -0.21, 0.04, -0.04, 0.23, 0.58);
  ctx.bezierCurveTo(0.51, 1.26, -0.24, 1.35, -0.45, 1.67);
  fill(ctx, g, 0.98);
  stroke(ctx, outline, nib, 0.91);
  ctx.beginPath();
  ctx.moveTo(-0.3, 1.48);
  ctx.bezierCurveTo(0.36, 0.86, -0.73, 0.91, -0.76, 0.35);
  ctx.bezierCurveTo(-1.16, 0.19, -1.08, -0.28, -0.85, -0.26);
  ctx.bezierCurveTo(-0.85, -0.51, -0.66, -0.72, -0.38, -0.6);
  ctx.bezierCurveTo(-0.13, -1.14, 0.43, -0.91, 0.37, -0.63);
  stroke(ctx, panel, nib * 2.75, 0.95);
  stroke(ctx, outline, nib * 0.65, 0.75);
  ctx.beginPath();
  ctx.moveTo(-0.32, 0.56);
  ctx.bezierCurveTo(-0.65, 0.42, -0.57, -0.15, -0.34, -0.1);
  ctx.bezierCurveTo(-0.41, -0.49, -0.02, -0.64, 0.18, -0.42);
  ctx.bezierCurveTo(0.65, -0.66, 1.19, -0.12, 0.86, 0.27);
  stroke(ctx, outline, nib * 0.72, 0.85);
  spiral(ctx, -0.19, 0.25, 0.35, 1.64, 1, outline, nib * 0.8);
  ctx.restore();
}

function ribbon(
  ctx: Pen,
  path: (t: number) => XY,
  width: (t: number) => number,
  tint: string,
  outline: string,
  threads: number,
) {
  const spine = Array.from({ length: 101 }, (_, i) => path(i / 100));
  const edge = (side: number) =>
    spine.map((p, i) => {
      const prev = spine[Math.max(0, i - 1)];
      const next = spine[Math.min(i + 1, 100)];
      const angle = Math.atan2(next.y - prev.y, next.x - prev.x);
      const offset = side * width(i / 100);
      return { x: p.x - offset * Math.sin(angle), y: p.y + offset * Math.cos(angle) };
    });
  const a = spine[0];
  const b = spine[100];
  const wash = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
  wash.addColorStop(0, paper);
  wash.addColorStop(0.37, between(paper, tint, 0.34));
  wash.addColorStop(1, tint);
  trace(ctx, [...edge(1), ...edge(-1).reverse()]);
  ctx.closePath();
  fill(ctx, wash, 0.89);
  stroke(ctx, outline, 0.86, 0.89);

  for (let i = 0; i < threads; i++) {
    trace(ctx, edge(-0.81 + (1.55 * i) / threads).slice(3 + i, 98 - i));
    stroke(ctx, i % 2 ? outline : panel, i % 2 ? 0.52 : 1.55, i % 2 ? 0.66 : 0.9);
  }
}

// Roll each scallop outwards along the actual curve between two observations.
function bank(ctx: Pen, tips: Mark[]) {
  if (tips.length < 2) return;

  const [outline, mid, light] = pigments;
  const base: XY[] = [];
  const crest: XY[] = [];
  const inner: XY[] = [];
  tips.forEach((p, i) => {
    const q = tips[(i + 1) % tips.length];
    const span = (q.angle - p.angle + turn) % turn;
    const lobes = Math.max(2, Math.round((span * (p.radius + q.radius)) / 55));

    for (let k = 0; k < lobes * 14; k++) {
      const t = k / (lobes * 14);
      const a = p.angle + span * t;
      const back = Math.sin(t * Math.PI) ** 2 * Math.min(1, span / 2.1);
      const r = mix(p.radius, q.radius, 0.5 - 0.5 * Math.cos(t * Math.PI)) * (1 - 0.53 * back);
      const swell = Math.sin(Math.PI * ((t * lobes) % 1)) ** 0.61;
      const rim = r + 6 + swell * (7 + 3 * Math.cos(a * 7));
      crest.push(xy(a, rim));
      base.push(xy(a, rim - 4));
      inner.push(xy(a, Math.max(14, r - 44 - swell * 6)));
    }
  });
  trace(ctx, crest);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, -164, 0, 150);
  g.addColorStop(0, panel);
  g.addColorStop(0.38, between(light, panel, 0.45));
  g.addColorStop(0.74, mid);
  g.addColorStop(1, light);
  fill(ctx, g, 0.91);
  stroke(ctx, outline, 1.17, 0.92);
  trace(ctx, base);
  ctx.closePath();
  stroke(ctx, panel, 2, 0.92);
  stroke(ctx, mid, 0.75, 0.9);

  for (let i = 1; i <= 5; i++) {
    trace(
      ctx,
      base.map((p, j) => lerp(p, inner[j], i / 6)),
    );
    ctx.closePath();
    stroke(ctx, i % 2 ? outline : panel, i % 2 ? 0.56 : 1.3, 0.42);
  }

  // Let the original landscape show through the thin centre of the wash.
  ctx.save();
  const fog = ctx.createRadialGradient(0, 0, 9, 0, 0, 85);
  fog.addColorStop(0, 'black');
  fog.addColorStop(0.63, '#000b');
  fog.addColorStop(1, 'transparent');
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(0, 0, 85, 0, turn);
  fill(ctx, fog, 0.89);
  ctx.restore();

  for (let j = 0; j < 3; j++) {
    trace(
      ctx,
      crest.map((p, i) => lerp({ x: 0, y: 0 }, p, 0.44 + j * 0.145 + 0.035 * Math.sin(i / 15))),
    );
    ctx.closePath();
    fill(ctx, j === 1 ? paper : light, 0.15);
    stroke(ctx, panel, 1.3, 0.78);
    stroke(ctx, mid, 0.47, 0.86);
  }
}

export function paintPlan(ctx: Pen, points: Mark[]) {
  const tips = crowns(points);

  if (!tips.length) return;

  const [outline, mid, light] = pigments;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  for (let i = 1; i <= 5; i++) {
    ctx.beginPath();
    ctx.arc(0, 0, (i * maxRadius) / 5, 0, turn);
    stroke(ctx, star, i === 5 ? 0.85 : 0.58, i === 5 ? 0.38 : 0.23);
  }

  bank(ctx, tips);

  for (const p of tips) {
    const a = p.angle;
    const r = p.radius;
    const side = Math.sin(a * 7 + 0.4) > 0 ? 1 : -1;
    const readings = points.filter((q) => q.id === p.id);
    const fullness = readings.reduce((sum, q) => sum + q.level, 0);
    const n = 9 + p.level * 2.25 + 0.31 * fullness;

    const wake = (t: number) => xy(a + 0.86 * (1 - t), r * (0.36 + 0.6 * t));
    ribbon(ctx, wake, (t) => t * t * n * 0.72, between(p.color, mid, 0.75), outline, 3);
    plume(ctx, xy(a, r - 9), a + 0.36, n * 1.18, between(light, p.color, 0.35), outline, side);

    if (r > 78) plume(ctx, xy(a - 0.25, r * 0.65), a - 0.88, n * 0.74, mid, outline, -side);
  }

  // Reserve room on concentric arcs, including across the zero-degree seam.
  ctx.globalAlpha = 1;
  ctx.font = '600 13.5px ' + tokens.font.wheel;
  const occupied: { radius: number; angle: number; half: number }[] = [];

  for (const p of tips.slice().sort((a, b) => b.radius - a.radius)) {
    const half = Math.min(ctx.measureText(p.name).width, 94) / 2 + 7;
    const ring = [208, 188, 168].find((radius) => {
      if (radius < p.radius + 9) return false;

      return occupied.every((label) => {
        const gap = Math.abs(label.angle - p.angle);
        return radius !== label.radius || Math.min(gap, turn - gap) * radius > half + label.half;
      });
    });

    if (!ring) continue;

    occupied.push({ radius: ring, angle: p.angle, half });
    const pos = xy(p.angle, ring);
    ctx.save();
    ctx.translate(pos.x, pos.y);
    ctx.rotate(p.angle + (Math.cos(p.angle) < 0 ? Math.PI : 0));
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = paper;
    ctx.lineWidth = 3.5;
    ctx.strokeText(p.name, 0, 0, 94);
    ctx.fillText(p.name, 0, 0, 94);
    ctx.restore();
  }

  ctx.restore();
}

export function dot(ctx: Pen, x: number, y: number, p: Mark, r: number) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, turn);
  fill(ctx, p.color, 1);
  stroke(ctx, panel, 2.7);
  stroke(ctx, ink, 1.02);
  ctx.restore();
}
