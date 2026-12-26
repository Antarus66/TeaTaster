// The same orthographic projection and coordinates drive drawing and hit testing.
// Only the paper, clay, ink and plant forms between the measurements vary.
import { mix, polar, turn, type Vertex, type Plane } from '@/shared/models/profile';
import type { ProfilePoint, Selection } from '@/shared/types/profile';
import { matches, type Projection } from '@/design-system/profile/projection/projection';
import { tokens } from '@/design-system/tokens';
import type { Family } from '@stories/AromaAtlasPrototype/atlas';

export type V = Vertex;
export type P = ProfilePoint;
export type Surface = (t: number, u: number) => V;
export type Drawing = (b: Brush, layer: Plane, index: number) => void;
export type Methods = readonly [Drawing, Drawing, Drawing];

export const { paper, ink } = tokens.color;
export const gold = '#a57b38';
export const jade = '#45796c';
export const blue = '#284c60';
export const vermilion = '#963e2b';
export const cream = '#fff8dc';
export const vertex = (x: number, y: number, z: number): V => ({ x, y, z });
export const center = (height: number) => vertex(0, height, 0);
export const add = (a: V, b: V) => vertex(a.x + b.x, a.y + b.y, a.z + b.z);
export const join = (a: V, b: V, t: number) =>
  vertex(mix(a.x, b.x, t), mix(a.y, b.y, t), mix(a.z, b.z, t));
export const path = (n: number, sample: (t: number) => V) =>
  Array.from({ length: n + 1 }, (_, i) => sample(i / n));
export const arc = (r: number, y: number, start = 0, span = turn, c = center(0)) =>
  path(Math.ceil(Math.abs(span) * 13) + 1, (t) => add(c, polar(start + t * span, r, y)));
export const noise = (i: number) => {
  const a = Math.sin(i * 339.83 + 99.8) * 43758.5453;
  return a - Math.floor(a);
};
export const lean = (v: V, angle: number, amount: number, dy = 0) =>
  add(v, polar(angle + Math.PI / 2, amount, dy));
export const width = (t: number) => Math.sin(Math.PI * t);

type Pigment = string | CanvasGradient;
export class Brush {
  alpha = 1;
  private pigments = new Map<string, Family>();
  constructor(
    readonly ctx: CanvasRenderingContext2D,
    readonly frame: Projection,
    readonly azimuth: number,
    readonly selection: Selection,
    readonly planes: readonly Plane[],
    families: Family[],
  ) {
    for (const f of families) for (const note of f.notes) this.pigments.set(note.id, f);
  }
  pigment(p: P) {
    const family = this.pigments.get(p.id);

    if (!family) throw new Error('Unmapped aroma ' + p.id);

    return family;
  }
  depth(v: V) {
    return v.z * Math.cos(this.azimuth) - v.x * Math.sin(this.azimuth);
  }
  sorted<T extends V>(points: readonly T[]) {
    return [...points].sort((a, b) => this.depth(a) - this.depth(b));
  }
  weight(p: P) {
    return matches(this.selection, p) ? 1 : 0.12;
  }
  tint(points: readonly P[]) {
    return this.selection.kind === 'all' || points.some((p) => matches(this.selection, p))
      ? 1
      : 0.17;
  }
  wash(from: V, to: V, ...colors: string[]) {
    const a = this.frame.project(from);
    const b = this.frame.project(to);
    const g = this.ctx.createLinearGradient(a.x, a.y, b.x, b.y);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  private trace(points: readonly V[]) {
    this.ctx.beginPath();

    for (const p of points) {
      const { x, y } = this.frame.project(p);
      this.ctx.lineTo(x, y);
    }
  }
  line(points: readonly V[], color: Pigment = ink, weight = 1, opacity = 1) {
    const c = this.ctx;
    this.trace(points);
    c.lineWidth = Math.max(0.35, weight * this.frame.scale);
    c.strokeStyle = color;
    c.globalAlpha = opacity * this.alpha;
    c.stroke();
  }
  fill(points: readonly V[], color: Pigment, opacity = 1) {
    this.trace(points);
    this.ctx.closePath();
    this.ctx.fillStyle = color;
    this.ctx.globalAlpha = opacity * this.alpha;
    this.ctx.fill();
  }
  disc(position: V, r: number, fill: Pigment, opacity = 1) {
    const c = this.ctx;
    const { x, y } = this.frame.project(position);
    c.beginPath();
    c.arc(x, y, r * this.frame.scale, 0, turn);
    c.fillStyle = fill;
    c.globalAlpha = opacity * this.alpha;
    c.fill();
  }
  orb(position: V, r: number, color: string, dark: string, opacity = 1) {
    const { x, y } = this.frame.project(position);
    const a = r * this.frame.scale;
    const g = this.ctx.createRadialGradient(x - 0.32 * a, y - 0.43 * a, a * 0.04, x, y, a);
    g.addColorStop(0, cream);
    g.addColorStop(0.48, color);
    g.addColorStop(1, dark);
    this.disc(position, r, g, opacity);
  }
  // A parametrised ribbon with its inked edges and optional parallel fibres.
  ribbon(shape: Surface, color: Pigment, outline: string, alpha: number, fibres = 0) {
    const left = path(20, (t) => shape(t, -1));
    const right = path(20, (t) => shape(t, 1));
    this.fill([...left, ...right.reverse()], color, 0.91 * alpha);
    this.line(left, outline, 1.05, 0.85 * alpha);
    this.line(right, outline, 0.84, 0.73 * alpha);

    for (let i = 1; i <= fibres; i++) {
      const u = (2 * i) / (fibres + 1) - 1;
      this.line(
        path(17, (t) => shape(t, u)),
        i % 2 ? outline : cream,
        0.72,
        (i % 2 ? 0.37 : 0.69) * alpha,
      );
    }
  }
}
