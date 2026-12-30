import { Mesh, OrthographicCamera, Scene, WebGLRenderer } from 'three';
import type { Projection } from '@/design-system/profile/projection/projection';
import { clouds } from '@/design-system/wheels/designs/CloudyMountains/profile/volume/clouds';
import type { Layer } from '@/design-system/wheels/designs/CloudyMountains/profile/model';
import { cloudGeometry } from '@stories/MistRotationPrototype/geometry';
import {
  inkOutline,
  cloudMaterial,
  crestTexture,
  type Finish,
} from '@stories/MistRotationPrototype/material';

export function createClouds(canvas: HTMLCanvasElement, banks: Layer[], finish: Finish) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 1, 3000);
  const shapes = clouds(banks);
  const outline = finish === 'ink' ? inkOutline() : undefined;
  const surfaces = banks.map((bank, index) => {
    const geometry = cloudGeometry(
      shapes.filter((shape) => shape.layer === index),
      bank.height,
    );
    const crest = crestTexture(bank, renderer.capabilities.getMaxAnisotropy());
    const mesh = new Mesh(geometry, cloudMaterial(crest, finish));
    mesh.position.y = bank.height;

    if (outline) mesh.add(new Mesh(geometry, outline));

    scene.add(mesh);
    return { mesh, crest, bank };
  });

  // Keep the display buffer, textures and meshes fixed through each drag.
  // Match the existing projection so the measurement dots stay registered.
  function draw(frame: Projection, infusion?: number) {
    const { width, height, cx, cy, scale, basis } = frame;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(width * density);
    const h = Math.round(height * density);

    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false);

    if (outline) outline.uniforms.stroke.value = 1.18 / scale;

    camera.left = -cx / scale;
    camera.top = cy / scale;
    camera.right = (width - cx) / scale;
    camera.bottom = (cy - height) / scale;
    camera.updateProjectionMatrix();
    camera.rotation.set(-Math.asin(basis.tilt), -Math.atan2(basis.sine, basis.cosine), 0, 'YXZ');
    camera.position.set(0, 0, 0);
    camera.translateZ(1400);

    for (const { mesh, bank } of surfaces) {
      mesh.visible = !infusion || infusion === bank.number;
    }

    renderer.render(scene, camera);
  }

  function dispose() {
    for (const { mesh, crest } of surfaces) {
      mesh.geometry.dispose();
      mesh.material.dispose();
      crest.dispose();
    }

    outline?.dispose();
    renderer.dispose();
  }

  return { draw, dispose };
}
