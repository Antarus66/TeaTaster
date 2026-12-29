import { interpolateRgb, rgb } from 'd3';
import type { Family } from '@stories/IndependentWheelPrototype/data/edition';
import type { Position } from '@stories/MinimalistPrototype/model';
import { botanical } from '@stories/MinimalistPrototype/color/preview/botanical';
import type { Finish } from '@stories/MinimalistPrototype/color/glaze/surface';

function channel(value: number) {
  const c = value / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}
function luminance(color: string) {
  const { r, g, b } = rgb(color);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}
export const ink = '#1c1813';
const depth = { Pearl: 0.18, Confluence: 0.36, Celadon: 0.25, Sancai: 0.3 };
export function rimColor(family: Family, finish: Finish) {
  const mix = interpolateRgb(botanical.pigment(family), botanical.deep(family));
  // Limit the depth on brown and red clay so dark labels stay readable.
  const floor = (luminance(ink) + 0.05) * 4.85 - 0.05;
  let t = depth[finish];

  while (t > 0 && luminance(mix(t)) < floor) t -= 0.02;

  return mix(t);
}

export function Rim({ position, finish, id }: { position: Position; finish: Finish; id: string }) {
  const base = rimColor(position.family, finish);
  const white = interpolateRgb(base, botanical.silk);
  const shade = interpolateRgb(base, botanical.deep(position.family));
  const pearl = finish === 'Pearl';
  return (
    <radialGradient id={id} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="488">
      <stop offset={418 / 488} stopColor={white(pearl ? 0.33 : 0.09)} />
      <stop offset="0.88" stopColor={base} />
      <stop offset="0.95" stopColor={white(pearl ? 0.1 : 0)} />
      <stop offset="0.983" stopColor={base} />
      <stop offset="1" stopColor={shade(0.26)} />
    </radialGradient>
  );
}
