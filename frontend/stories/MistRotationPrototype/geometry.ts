import { Color, Float32BufferAttribute, SphereGeometry, Vector3 } from 'three';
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
  const pigment = new Color(ball.color);

  function radius(ray: Vector3) {
    const x = (ray.x * sin - ray.z * cos) / ball.length;
    const y = ray.y / ball.height;
    const z = (ray.x * cos + ray.z * sin) / ball.width;
    const a = x * x + y * y + z * z;
    const b = x * along + y * up;
    return (Math.sqrt(b * b + a * inside) - b) / a;
  }

  return { radius, pigment };
}

export function cloudGeometry(billows: Billow[], center: number) {
  // Weld the seam before computing normals. Sample more densely around
  // the shoulders of these shallow clouds than around their poles.
  const sphere = new SphereGeometry(1, 180, 80);
  sphere.deleteAttribute('normal');
  sphere.deleteAttribute('uv');
  const geometry = mergeVertices(sphere);
  sphere.dispose();
  const positions = geometry.getAttribute('position');
  const colors = new Float32BufferAttribute(new Float32Array(positions.count * 3), 3);
  const lobes = billows.map((ball) => ellipsoid(ball, center));
  const ray = new Vector3();
  const tint = new Color();
  const join = 12;

  for (let i = 0; i < positions.count; i++) {
    ray.fromBufferAttribute(positions, i);
    ray.y *= 0.32;
    ray.normalize();
    let reach = 0;

    for (const lobe of lobes) {
      const r = lobe.radius(ray);
      // A soft maximum rounds intersections without changing isolated tips.
      const overlap = Math.max(0, join - Math.abs(r - reach));
      tint.lerp(lobe.pigment, Math.max(0, Math.min(1, 0.5 + (r - reach) / (2 * join))));
      reach = Math.max(reach, r) + (overlap * overlap) / (4 * join);
    }

    positions.setXYZ(i, ray.x * reach, ray.y * reach, ray.z * reach);
    colors.setXYZ(i, tint.r, tint.g, tint.b);
  }

  geometry.setAttribute('color', colors);
  geometry.computeVertexNormals();
  return geometry;
}
