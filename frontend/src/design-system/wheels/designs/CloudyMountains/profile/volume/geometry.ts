import { SphereGeometry, Vector3 } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Billow } from '@/design-system/wheels/designs/CloudyMountains/profile/volume/clouds';

// All the ellipsoids contain the infusion origin. In their local unit sphere
// solve |origin + t * ray|² = 1 for the outward intersection.
function ellipsoid(ball: Billow, center: number) {
  const sin = Math.sin(ball.angle);
  const cos = Math.cos(ball.angle);
  const along = -(ball.x * sin - ball.z * cos) / ball.length;
  const up = (center - ball.y) / ball.height;
  const inside = 1 - along * along - up * up;

  function radius(ray: Vector3) {
    const x = (ray.x * sin - ray.z * cos) / ball.length;
    const y = ray.y / ball.height;
    const z = (ray.x * cos + ray.z * sin) / ball.width;
    const a = x * x + y * y + z * z;
    const b = x * along + y * up;
    return (Math.sqrt(b * b + a * inside) - b) / a;
  }

  return radius;
}

export function cloudGeometry(billows: Billow[], center: number, compression = 1) {
  // Weld the seam before computing normals. Sample more densely around
  // the shoulders of these shallow clouds than around their poles.
  const sphere = new SphereGeometry(1, 180, 80);
  sphere.deleteAttribute('normal');
  sphere.deleteAttribute('uv');
  const geometry = mergeVertices(sphere);
  sphere.dispose();
  const positions = geometry.getAttribute('position');
  const radii = billows.map((ball) => ellipsoid(ball, center));
  const ray = new Vector3();
  const join = 12 * compression;

  for (let i = 0; i < positions.count; i++) {
    ray.fromBufferAttribute(positions, i);
    ray.y *= 0.32 * compression;
    ray.normalize();
    let reach = 0;

    for (const radius of radii) {
      const r = radius(ray);
      // A soft maximum rounds intersections without changing isolated tips.
      const overlap = Math.max(0, join - Math.abs(r - reach));
      reach = Math.max(reach, r) + (overlap * overlap) / (4 * join);
    }

    positions.setXYZ(i, ray.x * reach, ray.y * reach, ray.z * reach);
  }

  geometry.computeVertexNormals();
  return geometry;
}
