import { polar, mix, turn, type Vertex } from '@/shared/models/profile';
import type { ProfilePoint } from '@/shared/types/profile';
import type { TastingStyle } from '@/design-system/profile/styles/catalog';
import type { Projection } from '@/design-system/profile/projection/projection';
import { tokens } from '@/design-system/tokens';

type Style = Exclude<TastingStyle, 'classic' | 'minimalist' | 'shino' | 'cloudy-mountains'>;
const { paper, ink, muted, green, star } = tokens.color;
const steps = (count: number, at: (t: number) => Vertex) =>
  Array.from({ length: count + 1 }, (_, i) => at(i / count));

// The tip is always the observed vertex. Only the material between the pivot
// and the tip curves out of the plane. Ink's two treatments share one plan.
export function edge(style: Style, p: ProfilePoint, t: number, side: number) {
  if (t === 1) return p;

  const petal = style === 'lotus';
  const width = Math.sin(Math.PI * t) ** 0.76;
  const angle = p.angle + (petal ? 0 : 2.36 * (1 - t) ** 2);
  const radius = mix(petal ? p.radius * 0.04 : Math.min(13, p.radius), p.radius, t);
  const offset =
    (petal ? Math.min(41, p.radius * 0.34) * (1 + 0.35 * t) : 23 * (1 - 0.5 * t)) * width * side;
  const height = petal
    ? -33 * (1 - t * t) + width * (13 + 10 * side * side)
    : 16 * Math.sin(turn * t) - 9 * side * width;
  const v = polar(angle, radius, p.y + height);
  return { ...v, x: v.x + Math.cos(angle) * offset, z: v.z + Math.sin(angle) * offset };
}

function tools(ctx: CanvasRenderingContext2D, frame: Projection, opacity: number) {
  function line(
    vertices: Vertex[],
    color: string,
    weight: number,
    alpha: number,
    fill?: string | CanvasGradient,
  ) {
    ctx.beginPath();

    for (const v of vertices) {
      const screen = frame.project(v);
      ctx.lineTo(screen.x, screen.y);
    }

    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.globalAlpha = opacity * alpha;
      ctx.fill();
    }

    ctx.lineWidth = weight * frame.scale;
    ctx.strokeStyle = color;
    ctx.globalAlpha = opacity * alpha * 0.78;
    ctx.stroke();
  }
  function wash(from: Vertex, to: Vertex, colors: string[]) {
    const a = frame.project(from);
    const b = frame.project(to);
    const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
    colors.forEach((value, i) => g.addColorStop(i / (colors.length - 1), value));
    return g;
  }
  return { line, wash };
}

type Brushes = ReturnType<typeof tools>;

function ribbon({ line, wash }: Brushes, style: Style, point: ProfilePoint, color: string) {
  const petal = style === 'lotus';
  const mid = edge(style, point, 0, 0);
  const colors = petal ? [star, color, paper, color] : [green, color, paper, color, ink];
  const surface = wash(mid, point, colors);
  const curve = (u: number) => steps(28, (t) => edge(style, point, t, u));
  line([...curve(-1), ...curve(1).reverse()], muted, 1.3, 0.9, surface);

  for (const u of [-0.8, -0.52, -0.24, 0, 0.24, 0.52, 0.8]) {
    line(curve(u), u === 0 ? ink : muted, u === 0 ? 1.1 : 0.6, u === 0 ? 0.66 : 0.43);
  }

  if (!petal) {
    for (const u of [1.12, 1.3, 1.52]) line(curve(u).slice(3, 25), green, 1, 0.6);
  }
}

function paperFan({ line, wash }: Brushes, p: ProfilePoint, color: string) {
  const pivot = polar(0, 0, p.y - 40);
  const spoke = (k: number, t = 1) =>
    polar(
      p.angle + 0.103 * k,
      (p.radius - 2 * Math.abs(k)) * t,
      mix(pivot.y, p.y + (k % 2 ? -11 : 0) + Math.abs(k) * 2, t),
    );

  for (let k = -4; k < 4; k++) {
    const light = k % 2 === 0;
    line(
      [pivot, spoke(k), spoke(k + 1)],
      light ? paper : muted,
      1,
      0.94,
      wash(pivot, spoke(k), light ? [star, paper, color] : [star, color, muted]),
    );

    for (const r of [0.53, 0.86, 0.96]) {
      line([spoke(k, r), spoke(k + 1, r)], light ? star : paper, 1, 0.86);
    }
  }
}

function pool(
  { line, wash }: Brushes,
  points: readonly ProfilePoint[],
  outline: readonly Vertex[],
  color: (id: string) => string,
) {
  const y = points[0].y;

  if (outline.length) {
    const water = wash(polar(1, 159, y), polar(4, 148, y), [
      green,
      tokens.color.line,
      paper,
      green,
    ]);
    line([...outline, outline[0]], green, 2, 0.75, water);

    for (let i = 1; i <= 19; i++) {
      const r = 0.07 * i + 0.06;
      const ring = outline.map((v) => ({ x: v.x * r, y: y - (1 - r) * 14, z: v.z * r }));
      line(
        [...ring, ring[0]],
        i < 10 ? paper : green,
        i % 4 === 0 ? 1.5 : 0.85,
        i < 10 ? 0.9 : (20 - i) / 14,
      );
    }
  }

  for (const p of points) {
    for (let i = 0; i < 5; i++) {
      const radius = 12 + i * 7;
      const wave = steps(40, (t) => ({
        x: p.x + radius * Math.cos(turn * t),
        y,
        z: p.z + radius * Math.sin(turn * t),
      }));
      line(wave, i % 2 ? paper : muted, 1.3, 1 - i * 0.15, i === 1 ? color(p.id) : undefined);
    }
  }
}

export function paintSurface(
  ctx: CanvasRenderingContext2D,
  frame: Projection,
  style: Style,
  points: readonly ProfilePoint[],
  outline: readonly Vertex[],
  color: (id: string) => string,
  alpha: number,
) {
  if (!points.length || !alpha) return;

  const ripple = style === 'ripple' ? frame.lift : 0;

  if (ripple) pool(tools(ctx, frame, alpha * ripple), points, outline, color);

  if (ripple === 1) return;

  const brushes = tools(ctx, frame, alpha * (1 - ripple));

  for (const point of points) {
    const pigment = color(point.id);

    if (style === 'folds') paperFan(brushes, point, pigment);
    else ribbon(brushes, style, point, pigment);
  }

  const height = points[0].y;

  if (style === 'lotus') {
    const root = polar(0, 0, height - 29);

    for (let i = 0; i < 15; i++) {
      const tip = polar((i * turn) / 15, 14 + 3 * (i % 3), height - 4 + 5 * Math.sin(i * 2));
      brushes.line([root, tip], star, 1.4, 0.84);
      brushes.line(
        steps(10, (t) => ({
          ...tip,
          x: tip.x + 2.6 * Math.cos(turn * t),
          y: tip.y + 2.6 * Math.sin(turn * t),
        })),
        star,
        1,
        1,
        paper,
      );
    }
  }
}
