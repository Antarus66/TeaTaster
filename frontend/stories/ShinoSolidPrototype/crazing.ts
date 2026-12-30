import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping } from 'three';

const size = 2048;
const index = (x: number, y: number) => ((x & (size - 1)) + (y & (size - 1)) * size) * 4;

// Grow fractures in both directions. Each later hairline stops when it meets
// an older one. The coordinates wrap so a crack can cross the back seam.
export function crazing() {
  let seed = 3911;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const bytes = new Uint8Array(size * size * 4);

  for (let i = 0; i < bytes.length; i += 4) {
    bytes[i + 1] = random() * 256;
  }

  function deposit(x: number, y: number, width: number, strength: number, channel: number) {
    const radius = Math.ceil(width);

    for (let j = -radius; j <= radius; j++) {
      for (let i = -radius; i <= radius; i++) {
        const u = Math.round(x) + i;
        const v = Math.round(y) + j;
        const d = ((u - x) ** 2 + (v - y) ** 2) / width ** 2;
        const k = index(u, v) + channel;
        bytes[k] = Math.max(bytes[k], strength * Math.max(0, 1 - d) ** 2);
      }
    }
  }

  for (let line = 0; line < 3250; line++) {
    const x = random() * size;
    const y = random() * size;
    const heading = random() * Math.PI;
    const power = (0.55 + random() * 0.45) * (line < 380 ? 1 : line < 1800 ? 0.7 : 0.49);
    const width = 0.82 + power * 1.42;

    if (bytes[index(x, y)] > 0) continue;

    // Record a tangent separately from the visible stain. This lets a new
    // crack turn towards an older one without colliding with its own edge.
    const path: number[] = [];

    for (const sign of [-1, 1]) {
      let a = heading;
      let u = x;
      let v = y;

      let turn = 0;

      for (let i = 0; i < 1540; i++) {
        const du = sign * Math.cos(a);
        const dv = sign * Math.sin(a);

        for (let step = 2; step <= 9; step++) {
          const prior = bytes[index(Math.round(u + step * du), Math.round(v + step * dv)) + 3];

          if (!prior) continue;

          const normal = ((prior - 1) / 253 - 0.5) * Math.PI;
          a += Math.asin(Math.sin(2 * (normal - a))) * 0.13;
          break;
        }

        turn = turn * 0.85 + (random() - 0.5) * 0.023;
        a += turn + (random() - 0.5) * 0.098;
        const direction = a + (random() - 0.5) * 0.49;
        u += sign * Math.cos(direction);
        v += sign * Math.sin(direction);
        const key = index(Math.round(u), Math.round(v));
        const hit = bytes[key + 3];
        deposit(u, v, width, power * (214 + random() * 41), 0);

        if (hit) break;

        path.push(key, 1 + Math.round(253 * (a / Math.PI - Math.floor(a / Math.PI))));
      }
    }

    for (let i = 0; i < path.length; i += 2) {
      const key = path[i];
      bytes[key + 3] = path[i + 1];
      bytes[((key + 4) % bytes.length) + 3] = path[i + 1];
    }
  }

  for (let i = 0; i < 11300; i++) {
    deposit(random() * size, random() * size, 1.1 + 4.9 * random() ** 5, 85 + 170 * random(), 2);
  }

  const texture = new DataTexture(bytes, size, size);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.generateMipmaps = true;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}
