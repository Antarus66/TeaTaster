import {
  CanvasTexture,
  RepeatWrapping,
  SRGBColorSpace,
  Texture,
  Raycaster,
  Vector3,
  Mesh,
  OrthographicCamera,
  Scene,
  WebGLRenderer,
} from 'three';
import { align } from '@/design-system/profile/projection/align';
import type { Projection } from '@/design-system/profile/projection/projection';
import type { ProfileSurface } from '@/design-system/profile/projection/paint';
import type { ProfilePoint, ProfileState } from '@/shared/types/profile';
import type { AdjacentPair, Geometry } from '@/shared/models/profile';
import { ridgedBody } from '@/design-system/wheels/designs/Shino/profile/kiln/ridges';
import { saucer } from '@/design-system/wheels/designs/Shino/profile/kiln/saucer';
import { glaze } from '@/design-system/wheels/designs/Shino/profile/kiln/glaze';

export function createKiln(
  model: Geometry,
  redraw: () => void,
  failed: () => void,
  tile?: HTMLCanvasElement,
) {
  const geometry = ridgedBody(model);

  const renderer = new WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 1, 4000);
  const texture = tile ? new CanvasTexture(tile) : new Texture();
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.anisotropy = 4;
  const sculpture = geometry
    ? new Mesh(geometry, glaze(texture, undefined, model.planes.length - 1))
    : undefined;

  if (sculpture) scene.add(sculpture);

  const bearings = new Map(
    model.planes.flatMap(({ points }) => points.map((p) => [p.id, p.angle] as const)),
  );
  let previousPairs: readonly AdjacentPair[] | undefined;
  let pose = '';
  const base = saucer(
    texture,
    () => {
      pose = '';
      redraw();
    },
    failed,
  );

  base.piece.material.uniforms.cupShadow.value = Boolean(sculpture);
  scene.add(base.piece);

  const canvas = renderer.domElement;
  canvas.addEventListener('webglcontextlost', failed);
  const ray = new Raycaster();
  const seen = new Map<ProfilePoint, boolean>();
  function visible(point: ProfilePoint) {
    const cached = seen.get(point);

    if (cached !== undefined) return cached;

    const target = new Vector3(point.x, point.y, point.z);
    const direction = camera.getWorldDirection(new Vector3());
    ray.set(target.clone().addScaledVector(direction, -1200), direction);
    ray.far = 1199.8;
    const exposed = !ray.intersectObjects(scene.children, false).length;
    seen.set(point, exposed);
    return exposed;
  }

  function artwork(
    state: ProfileState,
    language: string,
    sections: SVGGElement | null,
    pairs?: readonly AdjacentPair[],
  ): ProfileSurface {
    const { selection } = state;
    const focusHeight =
      'number' in selection
        ? model.planes.find((g) => g.number === selection.number)?.height
        : undefined;
    const angle = selection.kind === 'aroma' ? bearings.get(selection.id) : undefined;

    function drawCeramic(ctx: CanvasRenderingContext2D, frame: Projection) {
      const { width, height, cx, cy, scale, basis } = frame;
      const material = sculpture?.material;

      if (material) {
        if (previousPairs !== pairs) {
          pairs?.forEach(({ from, to }, i) => {
            material.uniforms.ironSpans.value[i].set(
              Math.sin(from.angle),
              -Math.cos(from.angle),
              from.y,
              to.y,
            );
          });
          material.uniforms.ironCount.value = pairs?.length ?? 0;
          previousPairs = pairs;
          pose = '';
        }

        material.uniforms.aromaBearing.value.set(
          angle === undefined ? 0 : Math.sin(angle),
          angle === undefined ? 0 : -Math.cos(angle),
        );
        material.uniforms.focusHeight.value = focusHeight ?? -1;
        material.uniforms.dim.value = selection.kind !== 'all';
      }

      base.piece.scale.y = frame.lift;
      base.print(sections, language, JSON.stringify(selection));

      if (canvas.width !== ctx.canvas.width || canvas.height !== ctx.canvas.height) {
        renderer.setSize(ctx.canvas.width, ctx.canvas.height, false);
      }

      const next = [
        canvas.width,
        canvas.height,
        width,
        height,
        cx,
        cy,
        scale,
        basis.sine,
        basis.cosine,
        basis.tilt,
        frame.lift,
        focusHeight,
        selection.kind,
        angle,
      ].join(',');

      if (pose !== next) {
        seen.clear();
        align(camera, frame);
        renderer.render(scene, camera);
        pose = next;
      }

      ctx.save();
      ctx.translate(cx, cy + 42 * basis.rise * scale);
      ctx.scale(scale, scale * basis.tilt);
      ctx.scale(1.75, 1.75);

      const shadow = ctx.createRadialGradient(0, 0, 45, 18, 0, 177);
      shadow.addColorStop(0, 'rgba(49,25,11,.84)');
      shadow.addColorStop(0.42, 'rgba(55,28,12,.42)');
      shadow.addColorStop(1, 'rgba(56,29,12,0)');
      ctx.fillStyle = shadow;
      ctx.fillRect(-180, -180, 390, 360);
      ctx.restore();
      ctx.drawImage(canvas, 0, 0, width, height);
    }

    const surface: ProfileSurface = (ctx, frame, plane) => {
      if (sculpture && plane === model.planes[0]) drawCeramic(ctx, frame);

      if (selection.kind === 'all') return () => {};
    };

    // The saucer is available even when there is no infusion plane to paint.
    if (!sculpture) surface.ground = drawCeramic;

    return surface;
  }
  return {
    artwork,
    visible,
    hasBody: Boolean(sculpture),
    dispose() {
      canvas.removeEventListener('webglcontextlost', failed);
      base.dispose();
      texture.dispose();
      sculpture?.geometry.dispose();
      sculpture?.material.dispose();
      renderer.dispose();
    },
  };
}
