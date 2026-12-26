import { polar, turn, mix } from '@/shared/models/profile';
import {
  add,
  arc,
  blue,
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
  vermilion,
  width,
  type Drawing,
  type Methods,
  type V,
} from '@stories/AromaAtlasPrototype/views/evolution/brush';

const folds: Drawing = (b, { height: y, points }) => {
  const pivot = center(y - 48);
  const focus = b.tint(points);

  for (const p of b.sorted(points)) {
    const f = b.pigment(p);
    const a = b.weight(p);

    for (let j = -4; j < 4; j++) {
      const side = (k: number, r = 1) =>
        polar(
          p.angle + 0.106 * k,
          Math.max(2, p.radius - 2 * Math.abs(k)) * r,
          y + (k % 2 ? -11 : 0) + Math.abs(k) * 2.5,
        );
      const a1 = side(j);
      const a2 = side(j + 1);
      const light = j % 2 === 0;
      b.fill(
        [pivot, a1, a2],
        b.wash(pivot, a2, gold, light ? cream : f.wash, light ? f.wash : f.ink),
        a * (light ? 0.96 : 0.77),
      );
      b.line([pivot, a1, a2], light ? f.ink : cream, 0.92, 0.79 * a);

      for (const t of [0.51, 0.86, 0.97]) {
        b.line([join(pivot, a1, t), join(pivot, a2, t)], light ? gold : cream, 1.3, a);
      }
    }

    b.line([pivot, p], gold, 2.4, a);
  }

  b.orb(pivot, 10, '#c0985b', '#775034', focus);
  b.disc(pivot, 4, vermilion, focus);
};

function slope(p: V, q: V, s: number) {
  return path(26, (t) => add(join(p, q, t), center((noise(t + s) - 0.5) * width(t) * 9)));
}
const peaks: Drawing = (b, { height: y, points }, index) => {
  const focus = b.tint(points);
  const base = center(y - 57);

  if (index === 5) b.disc(polar(0.79, 116, y + 37), 30, vermilion, 0.72 * focus);

  for (const p of b.sorted(points)) {
    const a = b.weight(p);
    const f = b.pigment(p);
    const flank = (t: number) => lean(polar(p.angle, p.radius * 0.78, y - 50), p.angle, t);
    const left = flank(-59);
    const right = flank(54);
    const ridge = flank(-9);
    const snow = slope(p, ridge, p.angle);
    b.fill(
      [base, left, ...slope(left, p, 1), ...snow],
      b.wash(p, base, paper, f.wash, blue),
      a * 0.91,
    );
    b.fill([...snow, right, ...slope(right, p, 6)], b.wash(p, right, f.ink, jade, cream), 0.88 * a);
    b.line([...slope(left, p, 1), ...slope(p, right, 6)], ink, 1, a * 0.82);

    for (let i = 1; i < 12; i++) {
      const line = slope(p, flank(-9 + 5 * i), i);
      b.line(line.slice(3 + (i % 3), 15 + (i % 7)), i % 3 ? cream : f.ink, 1, 0.69 * a);
    }

    for (let j = 0; j < 4; j++) {
      const tree = join(ridge, left, 0.25 + j * 0.16);
      const h = noise(j + p.angle) * 13 + 6;
      b.line([tree, add(tree, center(h))], blue, 1, a);

      for (let k = 0; k < 3; k++) {
        const branch = add(tree, center(h * k * 0.21));
        b.fill(
          [
            lean(branch, p.angle, -h * 0.23),
            add(branch, center(h * 0.61)),
            lean(branch, p.angle, h * 0.23),
          ],
          blue,
          0.85 * a,
        );
      }
    }
  }

  for (let i = 0; i < 5; i++) {
    const mist = path(42, (t) =>
      polar(t * turn, 100 + 46 * Math.sin(t * turn * 3 + i * 0.2), y - 58 + i * 2),
    );
    b.line(mist, i % 2 ? blue : cream, 1.7, 0.45 * focus);
  }
};

const tassels: Drawing = (b, { height: y, points }, index) => {
  const focus = b.tint(points);
  const hinge = center(y + 36);

  if (index) b.line([center(y - 50), hinge], gold, 3, 0.78 * focus);

  const r = 57 + Math.max(0, ...points.map((p) => p.radius)) * 0.71;

  for (const p of b.sorted(points)) {
    const f = b.pigment(p);
    const a = b.weight(p);
    const top = polar(p.angle, p.radius, y + 34);
    const rod = polar(p.angle, r, y + 38);
    b.line([hinge, rod], gold, 3.8, a);
    b.line([hinge, rod], cream, 0.9, a);
    const shade = path(10, (t) =>
      polar(p.angle + (t - 0.5) * 0.49, r, y + 38 - 8 * Math.abs(Math.sin(turn * t * 2))),
    );
    b.fill([hinge, ...shade], f.wash, 0.76 * a);
    b.line(shade, f.ink, 1.2, a);
    b.line([rod, top, p], vermilion, 1.43, a);

    for (let j = 0; j < 13; j++) {
      const u = j / 6 - 1;
      const silk = path(12, (t) =>
        lean(
          add(p, center(-t * mix(18, 34, p.level / 5))),
          p.angle,
          Math.sin(t * 4) * 2 + u * (1 + t * 7),
        ),
      );
      b.line(silk, j % 3 === 0 ? f.ink : f.wash, 1.59, a * 0.98);
    }

    b.line(arc(4, -9, 0, turn, p), gold, 2.7, a);
    b.orb(add(p, center(9)), 4, cream, vermilion, a);
  }

  b.orb(hinge, 9, vermilion, ink, focus);
};
export const fan: Methods = [folds, peaks, tassels];
