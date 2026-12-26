import { mix, polar, turn } from '@/shared/models/profile';
import {
  add,
  arc,
  blue,
  center,
  cream,
  jade,
  join,
  lean,
  noise,
  paper,
  path,
  vertex,
  width,
  type Drawing,
  type Methods,
  type Surface,
} from '@stories/AromaAtlasPrototype/views/evolution/brush';

// Tapered bands spiral in the same direction as the streams on the wheel.
const wakes: Drawing = (b, { height: y, points }, index) => {
  const focus = b.tint(points);

  for (const p of b.sorted(points)) {
    const a = b.weight(p);
    const f = b.pigment(p);
    const shape: Surface = (t, u) => {
      const r = mix(13, p.radius, t);
      const angle = p.angle + 2.36 * (1 - t) ** 2;
      const brush = (4 + 19 * width(t) ** 0.6) * (1.02 - t * 0.5);
      return lean(
        polar(angle, r, y + 16 * Math.sin(t * turn) - 9 * u * width(t)),
        angle - 0.44,
        brush * u,
      );
    };
    b.ribbon(shape, b.wash(shape(0.2, 0), p, blue, f.wash, paper, f.ink), f.ink, a * 0.91, 4);

    for (let j = 0; j < 7; j++) {
      const t = noise(j + p.angle) * 0.52;
      const u = 1.05 + noise(j * p.angle) * 0.8;
      b.line(
        path(15, (s) => shape(t + s * (1 - t), u)),
        f.ink,
        0.57 + noise(j) * 1.3,
        a * 0.42,
      );
      b.disc(shape(t, u + 0.1), 0.7 + noise(j + index) * 1.6, f.ink, a * 0.8);
    }
  }

  b.line(arc(14, y), blue, 2.1, focus);
  b.line(arc(19, y - 2, 0, turn * 0.79), blue, 1, focus);
};

const falls: Drawing = (b, { height: y, points }, index) => {
  const wave = (v: number, u: number) => {
    const a = (v / 425) * turn * 1.35;
    const band = 107 + 17 * Math.sin(a - 0.5);
    return vertex(
      Math.sin(a) * 67 + Math.cos(a * 0.58) * band * u,
      v,
      Math.cos(a) * 57 - Math.sin(a * 0.58) * band * u + Math.sin(u * 11) * 11,
    );
  };
  const a = b.tint(points);

  if (index < 5) {
    for (let i = 0; i < 34; i++) {
      const u = i / 16.5 - 1;
      const edge = (t: number, d: number) => wave(y + t * 85, u + d / 16.5);
      const color = i % 11 < 3 ? blue : i % 11 === 8 ? cream : jade;
      b.fill(
        [...path(18, (t) => edge(t, 0)), ...path(18, (t) => edge(1 - t, 1.08))],
        color,
        (0.29 + noise(i) * 0.45) * a,
      );
      b.line(
        path(20, (t) => edge(t, 0)),
        color,
        0.82,
        a * 0.77,
      );
      b.line(
        path(20, (t) => edge(t, 0.46)),
        cream,
        noise(i) + 0.33,
        a * 0.73,
      );
    }
  }

  for (const p of b.sorted(points)) {
    const f = b.pigment(p);
    const focus = b.weight(p);
    const root = wave(y, Math.sin(p.angle) * 0.8);
    const branch: Surface = (t, u) =>
      lean(add(join(root, p, t), center(width(t) * (20 - 5 * u))), p.angle, (16 - 13 * t) * u);
    b.ribbon(branch, b.wash(root, p, blue, cream, f.wash), f.ink, focus * 0.88, 4);

    for (let j = 0; j < 5; j++) {
      b.disc(
        lean(p, p.angle, 24 * noise(j + p.angle) - 12, noise(j + 2) * 20 - 8),
        1.2,
        f.ink,
        focus,
      );
    }
  }

  const foam = wave(y, 0);

  for (let i = 0; i < 5; i++) {
    b.line(arc(38 + 9 * i, -i * 0.9, 0, turn, foam), i % 2 ? blue : cream, 1.7, 0.77 * a);
  }
};

const pools: Drawing = (b, layer, index) => {
  const { points, outline, height: y } = layer;
  const focus = b.tint(points);
  const base = center(y - 14);

  if (!points.length) return;

  const edge = (scale: number) =>
    outline.map((v, i) => add(join(base, v, scale), center(1.6 * Math.sin(i * 0.27 + index))));
  const lake = edge(1);
  b.fill(
    lake,
    b.wash(polar(1, 159, y), polar(4, 148, y), '#31556d', '#84ada6', paper, '#518095'),
    0.71 * focus,
  );

  for (let i = 1; i <= 21; i++) {
    b.line(
      edge(0.069 * i + 0.07),
      i < 10 ? cream : i % 3 === 0 ? jade : blue,
      i % 4 === 0 ? 1.44 : 0.75,
      (i < 11 ? 0.76 : (0.6 * (22 - i)) / 11) * focus,
    );
  }

  b.line([...outline, outline[0]], blue, 2.2, focus);

  for (const p of b.sorted(points)) {
    const f = b.pigment(p);
    const a = b.weight(p);
    b.fill(arc(24, 0, 0, turn, p), f.wash, a * 0.78);

    for (let i = 0; i < 5; i++) {
      b.line(
        arc(12 + 7 * i, 0, i * 0.7, turn - i * 0.18, p),
        i % 2 ? cream : f.ink,
        1.2,
        a * (1 - i * 0.15),
      );
    }

    b.orb(p, 9, f.wash, f.ink, a);
  }
};
export const inkCurrents: Methods = [wakes, falls, pools];
