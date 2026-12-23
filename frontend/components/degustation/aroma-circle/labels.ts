import { tokens } from '../../../design-system/tokens';

const radians = Math.PI / 180;

// Layout midpoints are clockwise degrees from twelve, in [0, 360).
export function lowerHalf(angle: number) {
  return angle > 90 && angle < 270;
}

export function categoryLabel(
  inner: number,
  outer: number,
  span: number,
  depth: number,
  label: string,
) {
  const radius = (inner + outer) / 2;
  const size = Math.min(depth ? 18 : 22, (outer - inner) * 0.6);
  const arc = span * radians;
  const fitted = Math.min(label.length * size * (depth ? 0.95 : 0.61), arc * inner * 0.88);
  return {
    radius,
    size: depth ? size : 28,
    weight: tokens.weight.wheelCategory,
    length: depth ? fitted : Math.min(fitted * 1.35, arc * radius * 0.88),
  };
}
