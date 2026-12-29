import {
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  MeshPhysicalMaterial,
  SRGBColorSpace,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from 'three';
import type { Vertex } from '@/shared/models/profile';
import { wellRadius, type Pair } from '@/design-system/wheels/designs/GlazedCup/profile/contract';
import { stripPoint } from '@/design-system/wheels/designs/GlazedCup/profile/ribbons/strip';
import { whiteGlaze, silk } from '@/design-system/wheels/designs/GlazedCup/Flowing/glaze/ink';

const jade = '#80aea8';
const { sin, cos } = Math;

function ceramic(tint: string, opacity = 1, map: CanvasTexture | null = null) {
  const material = new MeshPhysicalMaterial({
    color: tint,
    side: DoubleSide,
    roughness: 0.39,
    clearcoat: 0.84,
    clearcoatRoughness: 0.2,
    specularIntensity: 0.62,
    map,
    transparent: opacity < 1,
    opacity,
    depthWrite: opacity >= 1,
  });
  // Long reflections of two studio windows follow the curved clear coat.
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      float sideLight = exp(-pow(abs((normal.x + .55) * 9.), 2.));
      float ribbonLight = exp(-pow(abs((normal.x + .64) * 45.), 2.));
      float softLight = exp(-pow(abs((normal.x - .79) * 6.5), 2.));
      float windowTop = smoothstep(-.5, .25, normal.y);
      float glint = (.16 * sideLight + .12 * ribbonLight + .08 * softLight) * (.44 + .56 * windowTop);
      outgoingLight = mix(outgoingLight,vec3(1.,.992,.946),glint);
      #include <opaque_fragment>
      `,
    );
  };
  return material;
}

function surface(
  sample: (u: number, v: number) => Vertex,
  columns: number,
  rows: number,
  textured = false,
) {
  const geometry = new BufferGeometry();
  const positions: number[] = [];
  const uv: number[] = [];
  const faces: number[] = [];

  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= columns; i++) {
      const { x, y, z } = sample(i / columns, j / rows);
      positions.push(x, y, z);

      if (textured) uv.push(0.5 + x / (2 * wellRadius), 0.5 - z / (2 * wellRadius));

      const n = i + (columns + 1) * j;

      if (i < columns && j < rows) {
        faces.push(n, n + 1, n + columns + 1, n + 1, n + columns + 2, n + columns + 1);
      }
    }
  }

  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));

  if (textured) geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));

  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  return geometry;
}

function rim(radius: number, y: number, width: number, tint: string, compact: boolean) {
  const mesh = new Mesh(
    new TorusGeometry(radius, width, compact ? 5 : 7, compact ? 64 : 112),
    ceramic(tint),
  );
  mesh.rotation.x = Math.PI / 2;
  mesh.position.y = y;
  return mesh;
}

export function dish(canvas: HTMLCanvasElement, compact: boolean) {
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  const bowl = surface(
    (u, v) => {
      const a = u * 2 * Math.PI;
      const r = wellRadius * v;
      const y = -18 * (1 - v ** 3) + 0.55 * sin(31 * v + 0.6 * cos(4 * a));
      return { x: r * sin(a), y, z: -r * cos(a) };
    },
    compact ? 48 : 96,
    compact ? 14 : 42,
    true,
  );
  return [
    new Mesh(bowl, ceramic(whiteGlaze, 1, map)),
    rim(wellRadius, 0, 2.4, whiteGlaze, compact),
    rim(wellRadius - 1, -3, 1.3, jade, compact),
  ];
}

export function ribbon(pair: Pair, tint: string, compact: boolean) {
  // Short intervals and intermediate lift frames need fewer triangles per strip.
  const strip = surface((u, v) => stripPoint(pair, u, v), compact ? 2 : 4, compact ? 12 : 28);
  const samples = Array.from({ length: 13 }, (_, i) => {
    const { x, y, z } = stripPoint(pair, 0.04, i / 12);
    return new Vector3(x, y, z);
  });
  const path = new CatmullRomCurve3(samples);
  const trim = new TubeGeometry(path, compact ? 10 : 16, 1.7, compact ? 4 : 6, false);
  return [
    new Mesh(strip, ceramic(tint, pair.active ? 0.85 : 0.08)),
    new Mesh(trim, ceramic(silk, pair.active ? 0.94 : 0.1)),
  ];
}
