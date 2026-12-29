import { interpolateRgb, rgb } from 'd3';
import { deep, ink, silk } from '@/design-system/wheels/designs/GlazedCup/Flowing/glaze/ink';

function channel(value: number) {
  const c = value / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}
function luminance(color: string) {
  const { r, g, b } = rgb(color);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function rimColor(pigment: string) {
  const mix = interpolateRgb(pigment, deep(pigment));
  // Limit the depth on brown and red clay so dark labels stay readable.
  const floor = (luminance(ink) + 0.05) * 4.85 - 0.05;
  let t = 0.36;

  while (t > 0 && luminance(mix(t)) < floor) t -= 0.02;

  return mix(t);
}

export function Rim({ pigment, id }: { pigment: string; id: string }) {
  const base = rimColor(pigment);
  const white = interpolateRgb(base, silk);
  const shade = interpolateRgb(base, deep(pigment));
  return (
    <radialGradient id={id} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="488">
      <stop offset={418 / 488} stopColor={white(0.09)} />
      <stop offset="0.88" stopColor={base} />
      <stop offset="0.983" stopColor={base} />
      <stop offset="1" stopColor={shade(0.26)} />
    </radialGradient>
  );
}
