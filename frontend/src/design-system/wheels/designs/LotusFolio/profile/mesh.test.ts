import { expect, test } from 'vitest';
import { projection, stops } from '@/design-system/profile/projection/projection';
import { projectGrain } from '@/design-system/wheels/designs/LotusFolio/profile/mesh';
import { profileState } from '@stories/profile/profileFixtures';

test.each([
  { azimuth: -0.66, tilt: 0.226, zoom: 1, density: 1 },
  { azimuth: 1.8, tilt: 0.67, zoom: 1.6, density: 2 },
  { azimuth: 4, tilt: 1.22, zoom: 2.5, density: 3 },
])('a fibre follows the curved paper at $azimuth radians', (camera) => {
  const bounds = { width: 820, height: 800, top: 0, left: 0 };
  const frame = projection(bounds, bounds, camera, stops.tower, profileState, 425, 6);
  const a = { x: 0, y: 0, z: 0 };
  const b = { x: 90, y: 25, z: -35 };
  const c = { x: 90, y: 25, z: 35 };
  const tip = { x: 180, y: 33, z: 0 };
  const curves = [
    [a, b, tip],
    [a, c, tip],
  ];
  // Halfway from the base to the middle of the first triangle's far edge.
  const fibre = frame.project({ x: 45, y: 12.5, z: 0 });
  const size = 512;
  const depth = new Float32Array(size * size);
  const samples = new Map<number, number>();
  function shade(index: number, u: number, v: number) {
    samples.set(index, Math.hypot(u - 45, v));
  }
  const { left, top, scale } = projectGrain({ size, depth, shade }, frame, curves, camera.density);
  const nearest = [...samples].reduce((best, sample) => (sample[1] < best[1] ? sample : best));
  const x = left + ((nearest[0] % size) + 0.5) / scale;
  const y = top + (Math.floor(nearest[0] / size) + 0.5) / scale;
  expect(Math.hypot(x - fibre.x, y - fibre.y) * scale).toBeLessThan(2);
});
