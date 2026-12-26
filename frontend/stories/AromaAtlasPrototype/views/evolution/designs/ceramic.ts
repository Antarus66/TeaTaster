import { mix, polar, turn } from '@/shared/models/profile';
import {
  add,
  arc,
  blue,
  center,
  cream,
  gold,
  ink,
  jade,
  lean,
  noise,
  paper,
  path,
  vermilion,
  width,
  type Drawing,
  type Methods,
  type Surface,
} from '@stories/AromaAtlasPrototype/views/evolution/brush';

const bowls: Drawing = (b, { height: y, points }) => {
  const r = Math.max(68, ...points.map((p) => p.radius)) + 18;
  const a = b.tint(points);
  const form = (t: number, u: number) =>
    polar(t * turn, r * (0.31 + 0.69 * Math.sin(Math.PI * u * 0.49)), y - 53 * Math.sqrt(1 - u));
  const glaze = b.wash(
    polar(b.azimuth - Math.PI / 2, r, y),
    polar(b.azimuth + Math.PI / 2, r, y),
    '#315a58',
    '#88b4a1',
    cream,
    '#90bdb3',
    '#44716c',
  );
  b.line(arc(0.32 * r, y - 54), blue, 6, a);
  b.line(arc(0.32 * r, y - 54), gold, 1.8, a);

  for (let i = 0; i < 32; i++) {
    const k = i / 32;
    const panel = [...path(14, (u) => form(k, u)), ...path(14, (u) => form(k + 0.032, 1 - u))];
    b.fill(panel, glaze, a * 0.91);
    b.line(panel, jade, 0.63, a * 0.57);
  }

  b.fill(arc(r, y), b.wash(center(y + 24), center(y - 38), '#386165', '#98b6ac', cream), 0.92 * a);
  b.line(arc(r, y), blue, 4, a);
  b.line(arc(r, y), cream, 2.1, a);
  b.line(arc(0.955 * r, y), gold, 1.3, a);

  for (let i = 0; i < 32; i++) {
    const mid = (i * turn) / 32;

    if (b.depth(polar(mid, 1, y)) < 0) continue;

    const scales = path(17, (t) =>
      polar(mid + (t * turn) / 32, r * (0.92 + 0.072 * width(t)), y - 29 + 20 * width(t)),
    );
    b.line(scales, blue, 1.5, 0.87 * a);
    b.line(
      scales.map((v) => add(v, center(-3))),
      cream,
      1,
      0.86 * a,
    );
  }

  for (const p of points) {
    const f = b.pigment(p);
    const on = b.weight(p);
    const vein: Surface = (t, u) =>
      lean(polar(p.angle, t * p.radius, y), p.angle, u * width(t) * 18);
    b.ribbon(vein, f.wash, f.ink, on, 1);
  }
};

const stamps: Drawing = (b, { height: y, points }, index) => {
  const a = b.tint(points);
  const hub = center(y - 20);
  b.line(arc(29, y - 19), gold, 2.3, a);

  if (index) b.line([center(y - 106), hub], jade, 3, 0.78 * a);

  for (const p of b.sorted(points)) {
    const f = b.pigment(p);
    const on = b.weight(p);
    const r = 12 + p.level * 2.35;
    const at = (d: number, s: number) => add(p, polar(p.angle + Math.PI / 6, s, d));
    b.line([hub, p], jade, 2.4, 0.74 * on);
    const face = arc(r, 0, 0, turn, p);
    const lower = arc(r, -22, 0, turn, p);
    b.fill(lower, vermilion, on);

    for (let i = 0; i < 24; i++) {
      const angle = (i * turn) / 24;
      const v = polar(angle, r, 0);

      if (b.depth(v) < 0) continue;

      const rim = add(p, v);
      const q = add(p, polar(angle + turn / 24, r, 0));
      b.fill(
        [rim, q, add(q, center(-21)), add(rim, center(-21))],
        b.wash(rim, add(q, center(-21)), f.ink, f.wash, '#6a8c83'),
        on,
      );
    }

    b.fill(face, f.wash, on);
    b.line(face, f.ink, 1.5, on);
    b.line(arc(r * 0.85, 0, 0, turn, p), cream, 1.4, on);

    for (let i = 0; i < 6; i++) {
      b.line(arc(5, 0, 0, turn, add(p, polar((i * turn) / 6, 11, 0))), f.ink, 0.95, on);
    }

    for (let i = -1; i < 2; i++) {
      b.line([lean(at(-14, r), p.angle, i * 5), lean(at(-6, r), p.angle, i * 5)], cream, 1.1, on);
    }
  }
};

const kiln: Drawing = (b, { height: y, points }, i) => {
  const a = b.tint(points);
  // The radius of each glazed course follows its mean recorded display level.
  function radius(k: number) {
    const row = b.planes[k].points;
    return (
      [87, 128, 100, 48, 107, 55][k] +
      (row.reduce((s, p) => s + p.level, 0) * 7) / Math.max(1, row.length)
    );
  }
  const r = radius(i);

  if (i < 5) {
    const wall = (t: number, angle: number) =>
      polar(angle, mix(r, radius(i + 1), t * t * (3 - 2 * t)), y + t * 85);
    const glaze = b.wash(
      polar(b.azimuth - Math.PI / 2, 135, y),
      polar(b.azimuth + Math.PI / 2, 135, y),
      '#285856',
      '#94c4b0',
      '#d3ded0',
      '#68988d',
      '#214d57',
    );

    for (let j = 0; j < 28; j++) {
      const angle = (j * turn) / 28;
      const step = turn / 28;

      if (b.depth(polar(angle + step / 2, 1, y)) < 0) continue;

      const patch = [
        ...path(21, (t) => wall(t, angle)),
        ...path(21, (t) => wall(1 - t, angle + step + 0.005)),
      ];
      b.fill(patch, glaze, 0.89 * a);
      const off = (t: number) => angle + 0.079 * Math.sin(j + 12 * t) + 0.06 * noise(t + j);
      b.line(
        path(6, (t) => wall(t, off(t))),
        blue,
        0.65,
        0.56 * a,
      );

      for (let k = 1; k <= 5; k++) {
        b.line(
          [wall(k / 6, off(k / 6)), wall((k - 0.44) / 6, off(k / 6) + 0.13)],
          gold,
          0.68,
          0.61 * a,
        );
      }
    }
  }

  if (i === 5) {
    b.fill(arc(r, y), blue, a);
    b.line(arc(r, y), cream, 6, a);
  }

  b.line(arc(r, y), gold, 2.4, 0.93 * a);
  b.line(arc(r, y - 4), paper, 1, 0.95 * a);

  for (const p of points) {
    const f = b.pigment(p);
    const on = b.weight(p);
    const stem: Surface = (t, u) =>
      lean(polar(p.angle, mix(r, p.radius, t), y + 9 * width(t)), p.angle, u * width(t) * 16);
    b.ribbon(stem, f.wash, f.ink, on, 1);
    b.line(arc(11, 0, 0, turn, p), gold, 2.3, on);
  }
};
export const ceramic: Methods = [bowls, stamps, kiln];
