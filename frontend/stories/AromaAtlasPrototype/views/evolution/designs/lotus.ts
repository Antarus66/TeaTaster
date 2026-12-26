import { polar, turn, mix } from '@/shared/models/profile';
import {
  add,
  arc,
  center,
  cream,
  gold,
  jade,
  lean,
  paper,
  path,
  vertex,
  width,
  type Drawing,
  type Methods,
  type Surface,
} from '@stories/AromaAtlasPrototype/views/evolution/brush';

const blossoms: Drawing = (b, layer, index) => {
  const { height: y, points } = layer;
  const focus = b.tint(points);
  const root = center(y - 33);

  if (index) {
    b.line(
      path(20, (t) => vertex(10 * width(t) * Math.sin(index), y - 84 + t * 53, 8 * width(t))),
      jade,
      3,
      0.8 * focus,
    );
  }

  // A pale calyx continues the wheel's twelve sepals under the measured petals.
  const calyx = Array.from({ length: 12 }, (_, i) =>
    polar((i * turn) / 12, 65 + (i % 2) * 18, y - 16),
  );

  for (const tip of b.sorted(calyx)) {
    const a = Math.atan2(tip.x, -tip.z);
    const shape: Surface = (t, u) =>
      lean(polar(a, 73 * t, y - 33 + 22 * t * t), a, 14 * width(t) * u);
    b.ribbon(shape, b.wash(root, tip, '#80a18b', '#d5d69c', paper), jade, 0.48 * focus, 1);
  }

  for (const p of b.sorted(points)) {
    const tone = b.pigment(p);
    const a = b.weight(p);
    const petal: Surface = (t, u) => {
      const curve = Math.pow(width(t), 0.76);
      const v = polar(
        p.angle,
        p.radius * (0.04 + 0.96 * t),
        y - 33 + 33 * t * t + curve * (13 + 10 * u * u),
      );
      return lean(v, p.angle, Math.min(41, p.radius * 0.34) * curve * (1 + 0.35 * t) * u);
    };
    b.ribbon(petal, b.wash(root, p, tone.ink, tone.wash, cream, tone.wash), tone.ink, a, 7);
    b.line(
      path(32, (t) => petal(t, 0)),
      tone.ink,
      1.3,
      a * 0.8,
    );
  }

  for (let i = 0; i < 15; i++) {
    const stamen = polar((i * turn) / 15, 14 + (i % 3) * 3, y - 4 + 5 * Math.sin(i * 2));
    b.line([root, stamen], gold, 1.2, focus);
    b.orb(stamen, 2.4, '#edc56b', gold, focus);
  }
};

const pads: Drawing = (b, { height: y, points }, index) => {
  const a = b.tint(points);
  const r = Math.max(55, ...points.map((p) => p.radius)) + 13;
  const start = index * 0.81 + 0.37;
  const edge = (t: number) => {
    const angle = start + turn * 0.955 * t;
    const wave = Math.sin(angle * 7 + index);
    return polar(angle, r + 4 * wave, y + 3 * wave + 4 * Math.sin(angle * 3) - 7);
  };
  const rim = path(142, edge);
  const base = center(y - 9);
  const leaf = [base, ...rim, base];
  b.fill(
    leaf.map((v) => add(v, center(-5))),
    jade,
    0.67 * a,
  );
  b.fill(leaf, b.wash(rim[15], rim[88], '#507867', '#b9ce9d', '#86a88e', '#e1d397'), a * 0.89);
  b.line(leaf, '#326c59', 1.8, a);

  for (let i = 0; i <= 24; i++) {
    const vein = edge(i / 24);
    b.line([base, vein], cream, 1.1, 0.81 * a);

    for (let j = 1; j <= 4; j++) {
      const t = j / 5;
      const c = polar(start + (turn * 0.955 * i) / 24, t * r, y - 8);
      b.line(
        [c, lean(c, start + (turn * 0.955 * i) / 24 + 0.42, -t * r * 0.2, 1)],
        jade,
        0.8,
        0.56 * a,
      );
    }
  }

  for (const p of points) {
    const f = b.pigment(p);
    b.line([base, p], f.ink, 1.7, b.weight(p) * 0.76);

    for (const size of [10, 16]) b.line(arc(size, -2, 0, turn, p), cream, 1.35, b.weight(p) * 0.81);

    b.orb(p, 9, f.wash, f.ink, b.weight(p));
  }

  if (index) b.line([center(y - 88), base], jade, 2, 0.56 * a);
};

const lantern: Drawing = (b, { height: y, points }, index) => {
  const next = b.planes[index + 1];
  const a = b.tint(points);
  const r = 38 + 94 * Math.sin((Math.PI * (index + 0.28)) / 5.56);

  if (next) {
    const upper = 38 + 94 * Math.sin((Math.PI * (index + 1.28)) / 5.56);
    const panels = Array.from({ length: 14 }, (_, k) => polar((k * turn) / 14, r, y));

    for (const start of b.sorted(panels)) {
      const angle = Math.atan2(start.x, -start.z);
      const silk: Surface = (t, u) =>
        polar(
          angle + u * (0.045 + 0.196 * width(t)),
          mix(r, upper, t) + width(t) * (20 - 12 * u * u),
          y + t * 85,
        );
      const front = b.depth(start) > 0;
      const rose = front ? '#ba5660' : '#b38668';
      b.ribbon(
        silk,
        b.wash(start, center(y + 85), rose, '#edaf86', cream, '#df8d89'),
        rose,
        (front ? 0.8 : 0.46) * a,
        4,
      );
    }
  }

  b.line(arc(r, y), gold, 2.6, 0.95 * a);
  b.line(arc(r, y + 3), cream, 1.4, a);

  for (const p of points) {
    const f = b.pigment(p);
    const silk: Surface = (t, u) =>
      lean(polar(p.angle, mix(r, p.radius, t), y - 18 * width(t)), p.angle, 13 * u * width(t));
    b.ribbon(silk, f.wash, f.ink, b.weight(p), 2);
  }

  if (!next || index === 0) {
    const dir = next ? -1 : 1;

    for (let i = 0; i < 5; i++) {
      b.line(arc(r * (1 - i * 0.15), y + dir * i * 4), i % 2 ? gold : '#7b4632', 4, a);
    }

    b.orb(center(y + dir * 25), 9, '#dda551', '#9a532f', a);
  }
};
export const lotus: Methods = [blossoms, pads, lantern];
