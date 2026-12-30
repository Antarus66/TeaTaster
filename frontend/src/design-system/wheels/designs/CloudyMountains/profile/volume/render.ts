import { Mesh, OrthographicCamera, Scene, WebGLRenderer } from 'three';
import { matches, type Projection } from '@/design-system/profile/projection/projection';
import {
  layers,
  type CreateRelief,
  type Layer,
  type Relief,
} from '@/design-system/wheels/designs/CloudyMountains/profile/model';
import {
  clouds,
  planeSpacing,
} from '@/design-system/wheels/designs/CloudyMountains/profile/volume/clouds';
import { cloudGeometry } from '@/design-system/wheels/designs/CloudyMountains/profile/volume/geometry';
import {
  inkOutline,
  cloudMaterial,
  crestTexture,
} from '@/design-system/wheels/designs/CloudyMountains/profile/volume/material';

export function alignCamera(camera: OrthographicCamera, frame: Projection) {
  const { width, height, cx, cy, scale, basis } = frame;
  camera.left = -cx / scale;
  camera.top = cy / scale;
  camera.right = (width - cx) / scale;
  camera.bottom = (cy - height) / scale;
  camera.updateProjectionMatrix();
  camera.rotation.set(-Math.asin(basis.tilt), -Math.atan2(basis.sine, basis.cosine), 0, 'YXZ');
  camera.position.set(0, 0, 0);
  camera.translateZ(1400);
  camera.updateMatrixWorld();
}

function createSurface(banks: Layer[], lost: () => void) {
  const canvas = document.createElement('canvas');
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 1, 3000);
  const outline = inkOutline();
  const shapes = clouds(banks);
  const compression = Math.min(1, planeSpacing(banks) / 85);
  // Keep the approved six-level resolution and bound total texture memory on long teas.
  const side = Math.min(1024, Math.floor(1024 * Math.sqrt(8 / banks.length)));
  function add(bank: Layer, index: number) {
    const geometry = cloudGeometry(
      shapes.filter((shape) => shape.layer === index),
      bank.height,
      compression,
    );
    const crest = crestTexture(bank, renderer.capabilities.getMaxAnisotropy(), side);
    const mesh = new Mesh(geometry, cloudMaterial(crest, compression));
    mesh.position.y = bank.height;
    mesh.add(new Mesh(geometry, outline));
    scene.add(mesh);
    return { mesh, crest, index };
  }

  const surfaces: ReturnType<typeof add>[] = [];
  canvas.addEventListener('webglcontextlost', lost);
  try {
    banks.forEach((bank, index) => {
      if (bank.points.length) surfaces.push(add(bank, index));
    });
  } catch (error) {
    dispose();
    throw error;
  }

  function draw(ctx: CanvasRenderingContext2D, frame: Projection, active: boolean[]) {
    const { width, height, scale } = frame;
    const density = Math.min(ctx.getTransform().a, 2);
    const w = Math.max(1, Math.round(width * density));
    const h = Math.max(1, Math.round(height * density));

    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false);

    outline.uniforms.stroke.value = 1.18 / scale;
    alignCamera(camera, frame);
    // Draw the subdued levels first so the inspected bank remains readable.
    function composite(selected: boolean, opacity: number) {
      for (const { mesh, index } of surfaces) mesh.visible = active[index] === selected;

      renderer.render(scene, camera);
      ctx.globalAlpha = opacity * frame.lift;
      ctx.drawImage(canvas, 0, 0, w / density, h / density);
    }
    ctx.save();
    try {
      if (surfaces.some(({ index }) => !active[index])) composite(false, 0.18);

      composite(true, 1);
    } finally {
      ctx.restore();
    }
  }

  function dispose() {
    canvas.removeEventListener('webglcontextlost', lost);

    for (const { mesh, crest } of surfaces) {
      mesh.geometry.dispose();
      mesh.material.dispose();
      crest.dispose();
    }

    outline.dispose();
    renderer.dispose();

    if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
  }

  return { draw, dispose };
}

// Construct the GPU surface only during painting. A strict-mode effect can
// dispose and then reuse the same handle. Selection never rebuilds geometry.
export const createRelief: CreateRelief = (model, labels, failed) => {
  const banks = layers(model, labels, { kind: 'all' });
  let surface: ReturnType<typeof createSurface> | undefined;
  function dispose() {
    surface?.dispose();
    surface = undefined;
  }
  const draw: Relief = (ctx, frame, selection) => {
    const active = banks.map((bank) => bank.points.some((point) => matches(selection, point)));

    if (!active.some(Boolean)) return;

    surface ??= createSurface(banks, failed);
    surface.draw(ctx, frame, active);
  };
  draw.dispose = dispose;
  return draw;
};
