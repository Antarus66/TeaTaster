import { expect, test } from 'vitest';
import { polar } from '@/shared/models/profile';
import { projection, stops } from '@/design-system/profile/projection/projection';
import { clouds } from '@/design-system/wheels/designs/CloudyMountains/profile/volume/clouds';
import { OrthographicCamera, Vector3 } from 'three';
import { cloudGeometry } from '@/design-system/wheels/designs/CloudyMountains/profile/volume/geometry';
import { alignCamera } from '@/design-system/wheels/designs/CloudyMountains/profile/volume/render';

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
  const mesh = cloudGeometry(body, 0);
  const position = mesh.getAttribute('position');
  const indices = mesh.getIndex()!;
  const camera = new OrthographicCamera();
  const ray = new Vector3();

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
      alignCamera(camera, frame);
      depth.fill(-Infinity);
      const vertices = Array.from({ length: position.count }, (_, i) => {
        ray.fromBufferAttribute(position, i).project(camera);
        return { x: ((1 + ray.x) * size) / 2, y: ((1 - ray.y) * size) / 2 };
      });

      // Scan each triangle at pixel centers to exercise the actual welded surface.
      for (let i = 0; i < indices.count; i += 3) {
        const tri = [0, 1, 2].map((j) => vertices[indices.getX(i + j)]);
        const ys = tri.map((p) => p.y);
        const bottom = Math.max(...ys);

        for (let y = Math.ceil(Math.min(...ys) - 0.5) + 0.5; y < bottom; y++) {
          const xs = [];

          for (let k = 0; k < 3; k++) {
            const a = tri[k];
            const b = tri[(k + 1) % 3];

            if (a.y > y !== b.y > y) xs.push(a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y));
          }

          const row = Math.floor(y) * size;
          depth.fill(
            1,
            row + Math.ceil(Math.min(...xs) - 0.5),
            row + Math.ceil(Math.max(...xs) - 0.5),
          );
        }
      }

      expect(regions(depth)).toEqual({ cloud: 1, air: 1 });
    }
  }

  mesh.dispose();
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
    const camera = new OrthographicCamera();
    alignCamera(camera, view);
    const projected = new Vector3(point.x, point.y, point.z).project(camera);
    expect(((1 + projected.x) * size) / 2).toBeCloseTo(x);
    expect(((1 - projected.y) * size) / 2).toBeCloseTo(y);
  }
});
