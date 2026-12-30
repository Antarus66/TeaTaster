import {
  CanvasTexture,
  Mesh,
  OrthographicCamera,
  RepeatWrapping,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from 'three';
import { align } from '@/design-system/profile/projection/align';
import type { ProfileSurface } from '@/design-system/profile/projection/surface';
import { ridgedBody } from '@/design-system/wheels/designs/Shino/profile/kiln/ridges';
import { saucer } from '@/design-system/wheels/designs/Shino/profile/kiln/saucer';
import { adjacentPairs, type Geometry } from '@/shared/models/profile';
import { traceGlaze, type Finish } from '@stories/ShinoTracePrototype/glaze';

const skipPoint = () => {};

export function firedCup(
  model: Geometry,
  tile: HTMLCanvasElement,
  finish: Finish,
  redraw: () => void,
  failed: () => void,
) {
  const geometry = ridgedBody(model);

  if (!geometry) return;

  const renderer = new WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 1, 4000);
  const texture = new CanvasTexture(tile);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.anisotropy = 4;
  const pairs = adjacentPairs(model.planes.flatMap((plane) => plane.points));
  const trace = traceGlaze(texture, finish, model.planes.length - 1);
  const dish = saucer(texture, redraw, failed);
  scene.add(new Mesh(geometry, trace.material), dish.piece);
  const canvas = renderer.domElement;
  canvas.addEventListener('webglcontextlost', failed);

  function artwork(id: string, language: string): ProfileSurface {
    const active = pairs.filter(({ from }) => from.id === id);
    trace.select(active);
    const surface: ProfileSurface = () => skipPoint;
    surface.ground = (ctx, frame) => {
      if (canvas.width !== ctx.canvas.width || canvas.height !== ctx.canvas.height) {
        renderer.setSize(ctx.canvas.width, ctx.canvas.height, false);
      }

      const sections = ctx.canvas.parentElement?.querySelector<SVGGElement>('[data-sections]');
      dish.print(sections ?? null, language, '');
      align(camera, frame);
      renderer.render(scene, camera);
      ctx.drawImage(canvas, 0, 0, frame.width, frame.height);
    };
    return surface;
  }
  return {
    artwork,
    dispose() {
      canvas.removeEventListener('webglcontextlost', failed);
      dish.dispose();
      geometry.dispose();
      trace.material.dispose();
      texture.dispose();
      renderer.dispose();
    },
  };
}
