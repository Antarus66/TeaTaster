import { ArcLabel } from '@/design-system';

const rad = Math.PI / 180;
const reverse = (angle: number) => Math.cos(angle * rad) < 0;
export function Arc({
  angle,
  span,
  radius,
  size,
  label,
}: {
  angle: number;
  span: number;
  radius: number;
  size: number;
  label: string;
}) {
  const upper = label.toUpperCase();
  return (
    <ArcLabel
      label={upper}
      radius={radius}
      size={size}
      length={Math.min(span * rad * radius - 18, upper.length * size * 0.62)}
      reverse={reverse(angle)}
      weight={400}
    />
  );
}
