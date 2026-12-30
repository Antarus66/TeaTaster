import { mix, smooth, turn, type Plane } from '@/shared/models/profile';

// Intersect a bearing with the chord between two samples of the shared folded outline.
function foldedRadius(angle: number, left: number, right: number, a: number, b: number) {
  const u = (angle - left + turn) % turn;
  const v = (right - angle + turn) % turn;
  return (a * b * Math.sin(u + v)) / (b * Math.sin(v) + a * Math.sin(u));
}

export function contour(angles: number[], plane: Plane) {
  // The Shino scale starts before noon. Use the same seam for both sorted lists.
  const start = angles[0];
  const outline = plane.outline
    .map(({ x, z }) => ({
      angle: start + ((Math.atan2(x, -z) - start + 2 * turn) % turn),
      radius: Math.hypot(x, z),
    }))
    .sort((a, b) => a.angle - b.angle);
  const points = [...plane.points].sort((a, b) => a.angle - b.angle);
  let edge = 0;
  let next = 0;
  return angles.map((angle) => {
    while (next < points.length && points[next].angle <= angle) next++;

    while (edge < outline.length && outline[edge].angle <= angle) edge++;

    const p = points[next - 1] ?? points[points.length - 1];

    if (angle === p.angle) return p.radius;

    const q = points[next] ?? points[0];
    const a = outline[edge - 1] ?? outline[outline.length - 1];
    const b = outline[edge] ?? outline[0];
    const folded = foldedRadius(angle, a.angle, b.angle, a.radius, b.radius);
    const span = q.angle - p.angle + (q.angle <= p.angle ? turn : 0);
    const distance = (angle - p.angle + turn) % turn;
    // Soften the shoulder near real observations only. Wide gaps still turn inward.
    const influence = 0.68 / (1 + (Math.min(distance, span - distance) / 0.85) ** 4);
    return mix(folded, mix(p.radius, q.radius, smooth(distance / span)), influence);
  });
}

export type Section = { height: number; radii: number[] };

// Limit the tangent to the two neighboring slopes. A missing infusion changes
// the interval length, and a reversal has a horizontal tangent at the extremum.
function tangent(a: Section, b: Section, c: Section, i: number) {
  const left = (b.radii[i] - a.radii[i]) / (b.height - a.height);
  const right = (c.radii[i] - b.radii[i]) / (c.height - b.height);
  return left * right > 0 ? (2 * left * right) / (left + right) : 0;
}

export function wall(sections: Section[]) {
  const rows = Math.max(4, Math.min(40, Math.floor(240 / sections.length)));
  const slopes = sections.map((s, k) =>
    s.radii.map((_, i) =>
      k > 0 && k + 1 < sections.length ? tangent(sections[k - 1], s, sections[k + 1], i) : 0,
    ),
  );
  const rings = [];

  for (let k = 0; k < sections.length - 1; k++) {
    const a = sections[k];
    const b = sections[k + 1];
    const span = b.height - a.height;

    for (let j = 0; j < rows; j++) {
      const u = j / rows;
      const radii = a.radii.map(
        (r, i) =>
          mix(r, b.radii[i], smooth(u)) +
          span * u * (1 - u) * ((1 - u) * slopes[k][i] - u * slopes[k + 1][i]),
      );
      rings.push({ radii, height: a.height + span * u, gap: 1.6 * span * Math.min(u, 1 - u) });
    }
  }

  return rings;
}
