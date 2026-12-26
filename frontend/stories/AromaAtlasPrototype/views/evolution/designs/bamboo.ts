import { mix, polar, turn } from '@/shared/models/profile';
import {
  add,
  arc,
  center,
  cream,
  gold,
  ink,
  jade,
  join,
  lean,
  noise,
  paper,
  path,
  width,
  type Drawing,
  type Methods,
  type Surface,
} from '@stories/AromaAtlasPrototype/views/evolution/brush';

const grove: Drawing = (b, { height: y, points }, index) => {
  // A stalk only connects consecutive picks of the same aroma.
  for (const p of b.sorted(points)) {
    const a = b.weight(p);
    const f = b.pigment(p);
    const previous = b.planes[index - 1]?.points.find((o) => o.id === p.id);
    const start = previous ?? polar(p.angle, p.radius * 0.89, y - 59);

    // Faint roots are separate from the scored internodes.
    if (!previous && y > 0) {
      const base = polar(p.angle, p.radius * 0.74, 0);
      b.line([base, start], jade, 3, 0.32 * a);
      b.line([base, start], cream, 1, 0.53 * a);

      for (let joint = 1; joint < index * 2; joint++) {
        b.line(arc(3, 0, 0, turn, join(base, start, joint / (index * 2))), jade, 1, 0.56 * a);
      }
    }

    const w = 3 + p.level * 0.63;
    const stalk: Surface = (t, u) => lean(join(start, p, t), b.azimuth, w * u);
    b.ribbon(
      stalk,
      b.wash(stalk(0.5, -1), stalk(0.5, 1), '#325644', '#a6b27a', '#4d7054'),
      jade,
      a,
      1,
    );

    for (const t of [0.1, 0.55, 0.95]) {
      b.line([stalk(t, -1.3), stalk(t, 1.3)], cream, 3, a);
      b.line([stalk(t + 0.025, -1.3), stalk(t + 0.025, 1.3)], ink, 1, a);
    }

    for (let j = 0; j < 4; j++) {
      const angle = p.angle + (j % 2 ? 1 : -1) * (0.49 + 0.24 * j);
      const origin = stalk(0.46 + 0.12 * j, 0);
      const leaf: Surface = (t, u) =>
        lean(
          add(
            origin,
            polar(angle, t * (32 + p.level * 7), Math.sin(t * 2.7) * 21 - 15 * t * (j % 2)),
          ),
          angle,
          8 * width(t) * u,
        );
      b.ribbon(leaf, b.wash(origin, leaf(1, 0), jade, f.wash, cream), j % 2 ? f.ink : jade, a, 1);
    }
  }

  b.line(arc(174, y), jade, 0.74, 0.28 * b.tint(points));
};

const slips: Drawing = (b, { height: y, points }) => {
  const a = b.tint(points);
  const radius = 135;

  for (const dy of [17, 22]) {
    b.line(arc(radius, y + dy), gold, 1.5, a);
  }

  for (const p of b.sorted(points)) {
    const f = b.pigment(p);
    const on = b.weight(p);
    const w = 11 + p.level * 1.8;
    const at = (d: number, s: number) =>
      lean(polar(p.angle, mix(p.radius, radius, d), y + d * 23), b.azimuth, w * s);
    const foot = (s: number) => lean(add(p, center(-5 - p.level * 6)), b.azimuth, w * s);
    const tone = b.wash(at(1, -1), foot(1), cream, f.wash, '#c89d60');
    b.fill(
      [at(1, -1), at(1, 1), lean(p, b.azimuth, w), foot(1), foot(-1), lean(p, b.azimuth, -w)],
      tone,
      on,
    );
    b.line(
      [
        at(1, -1),
        at(1, 1),
        lean(p, b.azimuth, w),
        foot(1),
        foot(-1),
        lean(p, b.azimuth, -w),
        at(1, -1),
      ],
      f.ink,
      1.25,
      on,
    );
    b.line([at(1, -0.8), lean(p, b.azimuth, -w * 0.8), foot(-0.8)], cream, 1.4, on);
    b.line([at(1, 0.82), lean(p, b.azimuth, w * 0.82), foot(0.82)], gold, 1.1, on);

    for (let j = 0; j < (p.recorded ?? 0); j++) {
      const top = add(p, center(-7 - 5 * j));
      b.line(
        [lean(top, b.azimuth, -w * 0.49), lean(top, b.azimuth, w * 0.49)],
        ink,
        1.3,
        on * 0.73,
      );
    }

    b.disc(at(0.84, 0), 3.7, f.ink, on);
    b.disc(at(0.84, 0), 1.7, cream, on);
  }
};

const weave: Drawing = (b, { height: y, points }, i) => {
  const a = b.tint(points);
  const r = 115 + 28 * Math.cos(i * 1.26);

  if (i < 5) {
    const next = 115 + 28 * Math.cos((i + 1) * 1.26);
    const rows = Array.from({ length: 28 }, (_, k) => polar((k * turn) / 28, r, y));

    for (const v of b.sorted(rows)) {
      const angle = Math.atan2(v.x, -v.z);
      const near = b.depth(v) > 0;

      for (const dir of [-1, 1]) {
        const band: Surface = (t, u) =>
          polar(
            angle + t * 0.67 * dir + u * 0.026,
            mix(r, next, t) + 3 * dir * Math.cos(6 * Math.PI * t),
            y + t * 85,
          );
        const color = dir === 1 ? '#bc8749' : '#578171';
        b.ribbon(
          band,
          b.wash(v, band(1, 0), color, '#f1d8a6', color),
          color,
          (near ? 0.79 : 0.37) * a,
          1,
        );
      }
    }
  }

  for (const d of [-3, 0, 3]) b.line(arc(r, y + d), d ? gold : cream, 2.1, a);

  for (const p of points) {
    const f = b.pigment(p);
    const on = b.weight(p);
    const knot = polar(p.angle, r, y);
    b.line([knot, p], f.ink, 3.8, on);
    b.line([knot, p], f.wash, 2, on);

    for (let j = 0; j < 4; j++) {
      const d = polar((j * turn) / 4, 7 + noise(j) * 3, 0);
      b.line(arc(6, 0, 0, turn, add(knot, d)), f.ink, 1.4, on);
    }
  }
};
export const bamboo: Methods = [grove, slips, weave];
