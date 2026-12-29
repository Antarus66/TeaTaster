import { expect, test } from 'vitest';
import { polar } from '@/shared/models/profile';
import { projection, stops } from '@/design-system/profile/projection/projection';
import { clouds } from '@/design-system/wheels/designs/CloudyMountains/profile/volume/clouds';
import { surfacePoint } from '@/design-system/wheels/designs/CloudyMountains/profile/volume/brushwork';
import { projectClouds } from '@/design-system/wheels/designs/CloudyMountains/profile/volume/projection';

const state = {
  view: 'tower',
  panel: 'table',
  selection: { kind: 'all' },
  names: false,
  infusions: false,
} as const;

const size = 320;
const stage = { width: size, height: size, left: 0, top: 0 };

// Flood both the cloud and the surrounding air. A hole adds another region
// of air and a detached fragment adds another region of cloud.
function regions(depth: Float32Array) {
  const seen = new Uint8Array(depth.length);
  const counts = { cloud: 0, air: 0 };
  const inside = (i: number) => depth[i] > -1e4;

  for (let i = 0; i < depth.length; i++) {
    if (seen[i]) continue;

    const filled = inside(i);
    counts[filled ? 'cloud' : 'air']++;
    const queue = [i];
    seen[i] = 1;

    for (const pixel of queue) {
      for (const next of [pixel - 1, pixel + 1, pixel - size, pixel + size]) {
        if (next < 0 || next >= depth.length || seen[next] || inside(next) !== filled) continue;

        seen[next] = 1;
        queue.push(next);
      }
    }
  }

  return counts;
}

test('one infusion has a single silhouette with no enclosed air throughout orbit', () => {
  const points = [0.01, 1.4, 3.14, 4.65, 6.26].map((angle, i) => {
    const level = ([5, 1, 5, 3, 2] as const)[i];
    const radius = 34.2 * level;
    return {
      ...polar(angle, radius, 0),
      angle,
      radius,
      level,
      number: 1,
      id: String(i),
      name: String(i),
      color: '#ffffff',
    };
  });
  const body = clouds([{ number: 1, height: 0, points }]);
  const depth = new Float32Array(size * size);
  const image = { data: new Uint8ClampedArray(depth.length * 4) };

  for (const tilt of [0, 0.235, 0.9, Math.PI / 2]) {
    for (const azimuth of [-0.81, 0, 1.55, 3.1]) {
      const frame = projection(
        stage,
        undefined,
        { tilt, azimuth, zoom: 1 },
        stops.tower,
        state,
        0,
        1,
        'cloudy-mountains',
      );
      projectClouds(frame, body, 1, { ...stage, depth, image });
      expect(regions(depth)).toEqual({ cloud: 1, air: 1 });
    }
  }
});

test('the same painted point stays fixed on a raised infusion during orbit and zoom', () => {
  const point = polar(2.42, 136.8, 177);

  for (const [azimuth, tilt, zoom] of [
    [-0.81, 0.235, 1],
    [1.32, 1.47, 1.3],
    [3.5, 0.045, 0.8],
  ]) {
    const view = projection(
      stage,
      undefined,
      { azimuth, tilt, zoom },
      stops.tower,
      state,
      425,
      6,
      'cloudy-mountains',
    );
    const { x, y } = view.project(point);
    const depth = point.y * Math.sin(tilt) - 136.8 * Math.cos(2.42 - azimuth) * Math.cos(tilt);

    for (const density of [0.5, 1.6]) {
      const world = surfacePoint(view, density)(
        x * density,
        y * density,
        depth * view.scale * density,
      );
      expect(world.x).toBeCloseTo(point.x);
      expect(world.y).toBeCloseTo(point.y);
      expect(world.z).toBeCloseTo(point.z);
    }
  }
});
