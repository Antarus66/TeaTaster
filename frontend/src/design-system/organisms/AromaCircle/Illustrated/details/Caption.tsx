import { ArcLabel } from '@/design-system';
import { rad } from '@/design-system/organisms/AromaCircle/Illustrated/art/geometry';

export function Caption({
  label,
  angle,
  r,
  size,
  width,
}: {
  label: string;
  angle: number;
  r: number;
  size: number;
  width: number;
}) {
  return (
    <ArcLabel
      label={label.toUpperCase()}
      radius={r}
      reverse={Math.cos(angle * rad) < 0}
      length={Math.min(label.length * size * 0.65, width)}
      size={size}
      weight={450}
    />
  );
}
