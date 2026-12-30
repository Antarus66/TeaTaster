import { polar, series } from '@/design-system/wheels/rendering/Illustrated/art/geometry';

export function stream(offset: number, inner: number, outer: number, reverse = false) {
  const points = series(37).map((i) => {
    const r = inner + ((outer - inner) * i) / 36;
    return polar(offset + 46 * ((425 - r) / 300) ** 2, r);
  });
  return (reverse ? points.reverse() : points).join(' ');
}
export function lane(offset: number, half: number, inside: number, outside: number) {
  return (
    'M' +
    stream(offset - half, inside, outside) +
    ' L' +
    stream(offset + half, inside, outside, true) +
    ' Z'
  );
}
