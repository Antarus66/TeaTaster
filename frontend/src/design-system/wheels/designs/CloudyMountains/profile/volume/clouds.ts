import { polar, type Vertex } from '@/shared/models/profile';
import type { Layer, Mark } from '@/design-system/wheels/designs/CloudyMountains/profile/model';

export type Billow = Vertex &
  Readonly<{
    layer: number;
    angle: number;
    length: number;
    width: number;
    height: number;
    color: string;
  }>;

// Every ellipsoid contains the same point on the infusion axis. Their union
// is star-shaped, so even its oblique projections cannot enclose a hole.
function billows(point: Mark, step: number, layer: number): Billow[] {
  const { angle, color, level, radius, y } = point;
  const reach = radius + 16 + 2 * level;
  const thickness = Math.min(1, step / 85) * (18 + 2.8 * level);
  const phase = Math.sin(angle * 7);
  const spread = Math.min(0.85, 0.415 + 21 / reach);

  function lobe(bearing: number, extent: number, breadth: number, rise: number, fullness: number) {
    const height = thickness * fullness;
    return {
      ...polar(bearing, extent * 0.44, y + height * rise),
      layer,
      angle: bearing,
      length: extent * 0.56,
      width: extent * breadth,
      height,
      color,
    };
  }

  return [
    lobe(angle, reach, 0.225, 0.31 * phase, 0.98),
    lobe(angle - 0.26, reach * 0.96, 0.19, 0.37, 0.85),
    lobe(angle + 0.25, reach * 0.935, 0.19, -0.29, 0.9),
    lobe(angle - spread, reach * (0.85 - 0.07 * phase), 0.244, -0.39, 0.79),
    lobe(angle + spread, reach * (0.86 + 0.08 * phase), 0.225, 0.46, 0.85),
  ];
}

function body(points: readonly Mark[], step: number, layer: number) {
  const shape = points.flatMap((point) => billows(point, step, layer));

  if (!shape.length) return shape;

  const crown = shape.reduce((a, b) => (a.length > b.length ? a : b));
  const radius = crown.length * 0.86;
  shape.push({
    x: 0,
    z: 0,
    y: points[0].y + crown.height * 0.16,
    height: crown.height * 1.12,
    width: radius,
    length: radius,
    layer,
    angle: 0,
    color: crown.color,
  });

  return shape;
}

export function planeSpacing(layers: readonly Layer[]) {
  const raised = layers.find((layer) => (layer.number ?? 0) > 1);
  return raised?.number ? raised.height / (raised.number - 1) : 85;
}

export function clouds(
  layers: readonly Layer[],
  include: (index: number) => boolean = () => true,
): Billow[] {
  const step = planeSpacing(layers);
  return layers.flatMap(({ points }, i) => (include(i) ? body(points, step, i) : []));
}
