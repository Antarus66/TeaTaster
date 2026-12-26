import { arc } from 'd3';

export type Ring = 'outer' | 'taste' | 'character';

const rad = Math.PI / 180;
export const outerDividerWidth = 2;
export const rimRadius = 965;
const leafRadius = 980;
const selectedRadius = leafRadius + (leafRadius - rimRadius);

export function band(start: number, end: number, innerRadius: number, outerRadius: number) {
  return (
    arc()({
      startAngle: start * rad,
      endAngle: end * rad,
      innerRadius,
      outerRadius,
    }) || ''
  );
}

export function ringLayout(ring: Ring, count: number) {
  const spacing = 360 / count;
  switch (ring) {
    case 'outer':
      return { ring, spacing, inside: 665, outside: leafRadius, offset: spacing / 2 };
    case 'taste':
      return { ring, spacing, inside: 360, outside: 447, offset: 0 };
    case 'character':
      return { ring, spacing, inside: 115, outside: 333, offset: spacing / 2 };
  }
}

export function choiceGeometry(
  layout: ReturnType<typeof ringLayout>,
  index: number,
  label: string,
  active: boolean,
) {
  const { ring, spacing, inside, outside, offset } = layout;
  const angle = index * spacing + offset;
  const radius = active && ring === 'outer' ? selectedRadius : outside;
  const sector = band(-spacing / 2, spacing / 2, inside, radius);
  const tangent = ring === 'taste';
  const flip = !tangent && angle > 180;
  const size = Math.min(22, spacing * rad * inside * 0.81);
  const estimatedLength =
    ring === 'outer' ? label.length * 22 * 0.68 : label.length * size * (tangent ? 0.59 : 0.85);
  const availableLength = tangent ? spacing * rad * 385 - 20 : ring === 'outer' ? 247 : 177;

  return { angle, sector, tangent, flip, size, length: Math.min(estimatedLength, availableLength) };
}
