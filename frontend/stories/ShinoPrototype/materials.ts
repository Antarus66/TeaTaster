import type { ProfileSurface } from '@/design-system/profile/projection/paint';
import { tools, petals, sample } from '@/design-system/profile/styles/shino/petals';
import { polar, turn } from '@/shared/models/profile';
import type { ProfilePoint } from '@/shared/types/profile';

type Brush = ReturnType<typeof tools>;

const iron = '#733e26';
const rust = '#b76236';
const white = '#fff9e9';
function bridge(b: Brush, points: readonly ProfilePoint[], color: (id: string) => string) {
  const { path, gradient, lift, y, flecks } = b;

  for (const p of points) {
    const arm = (side: number, offset = 0) =>
      sample(54, (t) => {
        const bend = Math.sin(Math.PI * t);
        const v = polar(p.angle + 0.27 * (1 - t), p.radius * t, y + (26 * bend - offset) * lift);
        const width = side * bend ** 0.7 * Math.min(20, p.radius * 0.24);
        return { ...v, x: v.x + Math.cos(p.angle) * width, z: v.z + Math.sin(p.angle) * width };
      });
    const top = arm(1);
    const underside = arm(-1, 9);
    path(
      [...top, ...underside.slice().reverse()],
      gradient(polar(p.angle, 0, y), p, [white, color(p.id), color(p.id)]),
      0.94,
    );
    path(top, iron, 0.95, 2.5);
    path(underside, rust, 0.86, 1.35);
    path(arm(0.74, 3), white, 0.89, 1.4);

    for (const t of [17, 36]) {
      const v = top[t];
      path([v, { ...underside[t], y: y - 20 * lift }], iron, 0.83, 2);
      path(
        [
          { ...v, x: v.x + 2 },
          { ...underside[t], x: underside[t].x + 3, y: y - 18 * lift },
        ],
        rust,
        0.5,
        1.2,
      );
    }

    flecks(top, 64, iron, 1.3, 0.77);
  }

  if (lift) path(b.ring(16, -9), iron, 0.78 * lift, 3);
}

function clay(b: Brush, points: readonly ProfilePoint[], color: (id: string) => string) {
  const { path, ring, y, lift, gradient, flecks } = b;
  const radius = Math.max(...points.map((p) => p.radius)) + 5;
  const foot = radius * 0.57;
  const earth = gradient(polar(4.72, radius, y), polar(1.57, radius, y), [
    '#64361e',
    '#b77449',
    '#deb991',
    '#f9e3be',
    '#bd7a4c',
    '#66351c',
  ]);
  const rim = ring(radius);

  if (lift) {
    path(ring(foot, -34), iron, lift * 0.84, 6);

    for (let i = 16; i >= 1; i--) {
      const r = radius - (radius - foot) * (i / 16) ** 2;
      path(ring(r, -2 * i), earth, 0.9 * lift);

      if (i % 3 === 0) path(ring(r, -2 * i), iron, 0.31 * lift, 1.25);
    }
  }

  path(rim, earth, 0.85);
  path(ring(radius - 7), white, 0.93);
  path(rim, iron, 0.72, 1.55);

  for (let i = 1; i <= 5; i++) {
    const r = (171 * i) / 5;

    if (r > radius) break;

    path(ring(r, 0, 0.41 * i, turn + 0.41 * i - 0.24), rust, 0.44, 1.25);
  }

  for (const p of points) {
    const r = p.radius;
    const petal = sample(34, (t) =>
      polar(p.angle - 0.127 + 0.254 * t, r - 4 + 4 * Math.sin(Math.PI * t), y),
    );
    const base = sample(32, (t) => polar(p.angle + 0.127 - 0.254 * t, Math.max(10, r - 29), y));
    path([...petal, ...base], color(p.id), 0.99);
    path(petal, iron, 0.99, 3.8);
    path([polar(p.angle, 16, y), polar(p.angle, r - 8, y)], color(p.id), 0.97, 3);
  }

  path(ring(radius - 3, 0, 3.61, 4.14), rust, 0.98, 9);
  flecks(rim, 520, iron, 1.7, 0.58);
  flecks(rim, 190, white, 1.25, 0.84);
}

export const pooled = petals(true);

export const materials = {
  glaze: petals(false),
  iron: (ctx, frame, plane, labels, opacity, trace) => {
    const points = plane.points.filter((p) => !trace || p.id === trace);

    if (points.length && opacity) {
      bridge(tools(ctx, frame, opacity, plane.height), points, (id) => labels.get(id)!.color);
    }
  },
  clay: (ctx, frame, plane, labels, opacity, trace) => {
    const points = plane.points.filter((p) => !trace || p.id === trace);

    if (points.length && opacity) {
      clay(tools(ctx, frame, opacity, plane.height), points, (id) => labels.get(id)!.color);
    }
  },
} satisfies Record<string, ProfileSurface>;
