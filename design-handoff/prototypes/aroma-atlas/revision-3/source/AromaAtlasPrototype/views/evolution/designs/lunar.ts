import { polar, turn } from '@/shared/models/profile';
import {
  add,
  arc,
  blue,
  center,
  cream,
  gold,
  ink,
  lean,
  noise,
  paper,
  path,
  vertex,
  type Brush,
  type Drawing,
  type Methods,
  type V,
} from '@stories/AromaAtlasPrototype/views/evolution/brush';

// A round moon faces the observer. Its terminator moves one phase per infusion.
function moon(b: Brush, c: V, phase: number, r: number, a: number) {
  b.disc(c, r + 1.6, gold, a);
  b.orb(c, r, '#46617a', '#1a354c', a);
  const side = phase < 4 ? 1 : -1;
  const limb = (t: number, u: number) => {
    const lat = Math.PI * (t - 0.5);
    return lean(add(c, center(r * Math.sin(lat))), b.azimuth, r * Math.cos(lat) * side * u);
  };
  const fraction = Math.cos((phase * turn) / 8);
  const lit = [...path(48, (t) => limb(t, 1)), ...path(48, (t) => limb(1 - t, fraction))];
  b.fill(lit, b.wash(c, add(c, center(r)), cream, '#f9d998'), a);

  for (let i = 0; i < 17; i++) b.disc(limb(noise(i), noise(i + 9) * 0.81), 1, ink, 0.12 * a);
}

const orbits: Drawing = (b, { height: y, points }, i) => {
  const a = b.tint(points);
  const base = center(y);

  if (i) b.line([center(y - 85), base], gold, 1.3, a * 0.83);

  for (const level of [1, 2, 3, 4, 5]) {
    const r = (171 * level) / 5;
    const on = points.some((p) => p.level === level);
    b.line(arc(r, y), on ? blue : gold, on ? 1.38 : 0.76, (on ? 0.7 : 0.39) * a);

    if (level === 5) {
      for (let k = 0; k < 36; k++) {
        b.line(
          [polar((turn * k) / 36, r, y), polar((turn * k) / 36, r + (k % 3 ? 4 : 9), y)],
          gold,
          1,
          a,
        );
      }
    }
  }

  moon(b, base, i + 1, 23, a);

  for (const p of b.sorted(points)) {
    const f = b.pigment(p);
    const on = b.weight(p);
    b.line(arc(p.radius, y, p.angle - 0.53, 0.53), f.ink, 3, on);
    b.orb(p, 10 + p.level * 0.9, f.wash, f.ink, on);

    if (p.level === 5) b.line(arc(20, 0, 0, turn, p), f.ink, 1, on);
  }
};

const constellations: Drawing = (b, { height: y, points }, i) => {
  const a = b.tint(points);
  const sky = (theta: number, t: number) =>
    polar(theta, 247 * Math.sqrt(1 - (2 * t - 1) ** 2), -34 + 492 * t);

  if (i === 0) {
    const c = center(212.5);
    const g = b.wash(
      lean(c, b.azimuth, -272, 130),
      lean(c, b.azimuth, 267, -124),
      '#1c344b',
      '#315570',
      '#7e9ca4',
    );
    b.disc(c, 247, g, 0.94 * b.tint(b.planes.flatMap((p) => p.points)));

    for (let j = 0; j < 12; j++) {
      b.line(
        path(66, (t) => sky((turn * j) / 12, t)),
        gold,
        1,
        0.52,
      );
    }

    for (let k = 0; k < 260; k++) {
      const v = sky(noise(k) * turn, noise(k + 8));
      b.disc(v, 0.3 + 1.35 * noise(k + 7), cream, 0.65);
    }
  }

  const rim = arc(247 * Math.sqrt(1 - ((2 * (y + 34)) / 492 - 1) ** 2), y);
  b.line(rim, cream, 0.91, 0.54 * a);
  points.forEach((p, j) => {
    const next = points[(j + 1) % points.length];

    if (points.length > 1) b.line([p, next], cream, 1.2, 0.92 * a);

    const upper = b.planes[i + 1]?.points.find((q) => q.id === p.id);

    if (upper) b.line([p, upper], gold, 2.1, b.weight(p));

    const on = b.weight(p);
    b.disc(p, 15, b.pigment(p).wash, 0.48 * on);
    const star = path(8, (t) => {
      const v = turn * t;
      const r = Math.round(t * 8) % 2 ? 4 : 10 + 1.6 * p.level;
      return lean(add(p, center(r * Math.cos(v))), b.azimuth, r * Math.sin(v) * 0.77);
    });
    b.fill(star, cream, on);
  });
};

const gates: Drawing = (b, { height: y, points }, i) => {
  const a = b.tint(points);
  const angle = (i * turn) / 6;
  const c = polar(angle, 90, y);
  const gateway = path(66, (t) =>
    add(c, add(lean(center(0), angle, 58 * Math.cos(t * turn)), center(58 * Math.sin(t * turn)))),
  );
  b.line(gateway, blue, 6.1, 0.94 * a);
  b.line(gateway, gold, 2.1, 0.96 * a);
  moon(b, c, i + 1, 43, a);
  const belt = path(78, (t) => polar(t * turn, 158, y + 18 * Math.sin(t * turn - angle)));
  b.line(belt, gold, 1.77, a);
  b.line(
    belt.map((v) => add(v, center(-3))),
    blue,
    0.8,
    a,
  );

  if (i < 5) {
    b.line(
      path(44, (t) => polar(angle + (t * turn) / 6, 90, y + t * 85)),
      gold,
      1.7,
      0.73 * a,
    );
  }

  for (const p of points) {
    const on = b.weight(p);
    const f = b.pigment(p);
    const post = polar(p.angle, 158, y + 18 * Math.sin(p.angle - angle));
    b.line([post, p], f.ink, 1.55, on);
    b.orb(post, 4, paper, blue, on);
    b.fill(
      path(4, (t) => add(p, vertex(12 * Math.cos(turn * t), 17 * Math.sin(turn * t), 0))),
      f.wash,
      on,
    );
  }
};
export const lunar: Methods = [orbits, constellations, gates];
