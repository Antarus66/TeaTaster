import { rgb } from 'd3';
import type { ProfilePoint } from '@/shared/types/profile';
import type { Glaze } from '@/design-system/profile/glaze/contract';
import { clamp } from '@/design-system/profile/projection/projection';

export const wellRadius = 178;
const { sin, cos, exp, sqrt } = Math;
const bell = (x: number) => exp(-x * x);
const curve = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));

function ink(p: ProfilePoint, colors: Glaze['colors']) {
  const color = colors.get(p.id);

  if (!color) throw Error('Missing published aroma color');

  const { r, g, b } = rgb(color);
  const channel = (value: number) => 1.26 * value - 74;
  return {
    angle: p.angle,
    radius: p.radius / wellRadius,
    red: channel(r),
    green: channel(g),
    blue: channel(b),
  };
}

// Paint behind each measured point in normalized wheel coordinates. Only
// the pigment twists. Strength and bearing belong to the projected points.
export function enamel(data: Uint8ClampedArray, size: number, glaze: Glaze) {
  const sources = glaze.strongest.map((p) => ink(p, glaze.colors));
  const slip = [238, 237, 220];

  for (let j = 0; j < size; ++j) {
    const y = (2 * (j + 0.5)) / size - 1;

    for (let i = 0; i < size; ++i) {
      const x = (2 * (i + 0.5)) / size - 1;
      const r = sqrt(x * x + y * y);

      if (r > 1.01) continue;

      const a = Math.atan2(x, -y);
      const n = sin(x * 13 + 3 * sin(y * 6)) * cos(y * 18 - 2 * cos(x * 8));
      const m = sin(56 * x + 3 * cos(13 * y)) * sin(39 * y + 1.7 * sin(17 * x));
      const ripple = 0.022 * n + 0.005 * m;
      const bend = 6.8 * (1 - r) ** 2;
      const turn = a - bend + ripple * 2.8;
      let red = 0;
      let green = 0;
      let blue = 0;
      let weight = 0;
      let vein = 0;

      for (const pigment of sources) {
        const d = pigment.radius - r;

        // Outside a trail's rounded endpoint, even the largest ripple (0.027)
        // cannot bring this pixel within the 3.5-width contribution cutoff.
        if (d < -(0.055 * 3.5 + 0.027)) continue;

        const t = clamp(d / pigment.radius);
        const drift = t * t * (2 - t);
        const angle =
          turn - pigment.angle + bend * (1 - drift) + 0.045 * sin(16 * r + pigment.angle);
        const width = 0.068 * (0.6 + 0.4 * r + 0.8 * sin(t * Math.PI)) + 0.009;
        const across = (2 * sin(angle * 0.5) * (r + 0.076)) / width;
        const end = Math.max(0, -d - ripple) / 0.055;
        const q = sqrt(across ** 2 + end ** 2);

        if (q > 3.5) continue;

        const w = bell(1.1 * q);
        const striae = 0.07 * sin(18 * q + 6 * r + 2 * n) + 0.025 * cos(46 * q + 3 * m);
        const density = w * (1 + striae);
        red += pigment.red * density;
        green += pigment.green * density;
        blue += pigment.blue * density;
        weight += density;
        vein +=
          bell((q - 0.97) * 13) * 0.36 +
          bell((q - 1.23) * 28) * 0.17 +
          bell((q - 0.74) * 15) * 0.08;
      }

      const core = curve((0.42 - r) / 0.42);
      const silk = 0.5 + 0.5 * sin(3 * turn + 0.7 * n + 6 * r);
      const glaze = (1 - exp(-weight * 2)) * (1 - 0.24 * core);
      const shine = cos(a + 0.89);
      const shadow =
        0.13 * bell((r - 0.916) / 0.074) + 0.07 * r * shine + 0.07 * bell((r - 0.64) / 0.028);
      const fleck = (Math.imul(i + 73, 374761393) ^ Math.imul(j + i * 19, 668265263)) >>> 0;
      const grain = (fleck % 1001) / 1000;
      const texture =
        3.5 * n +
        1.8 * m +
        10 * (grain - 0.5) -
        (grain > 0.995 ? 36 : 0) +
        1.4 * sin(290 * r + 0.55 * n) +
        1.7 * cos(99 * r - n);
      const highlight = clamp(
        0.82 * bell((r - 0.98) / 0.012) +
          0.56 * bell((r - 0.667) / 0.01) * shine ** 4 +
          0.75 * bell((r - 0.861 + 0.019 * cos(a * 3)) / 0.022) * Math.max(0, -shine) ** 12 +
          0.3 * bell((r - 0.8) / 0.11) * Math.max(0, -shine) ** 5 +
          (0.6 * vein) / (1 + weight) +
          0.55 * core * silk ** 6,
      );
      function channel(base: number, pigment: number, pearl: number) {
        const dye = weight > 0 ? pigment / weight : base;
        const coat = base + glaze * (dye - base) + core * (pearl - base) * (0.24 + 0.32 * silk);
        const body = coat * (1 - shadow) + texture;
        return body + (255 - body) * highlight;
      }
      const k = 4 * (j * size + i);
      data[k] = channel(slip[0], red, 247);
      data[k + 1] = channel(slip[1], green, 235);
      data[k + 2] = channel(slip[2], blue, 203);
      data[k + 3] = 255;
    }
  }
}
