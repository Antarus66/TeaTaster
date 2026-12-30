import { Mesh, OrthographicCamera, Scene, WebGLRenderer } from 'three';
import { align } from '@/design-system/wheels/designs/GlazedCup/profile/ribbons/scene';
import type { ProfileSurface } from '@/design-system/profile/projection/paint';
import { paintTrace } from '@/design-system/profile/projection/trace';
import { aromaTrace } from '@/design-system/wheels/rendering/trace';
import type { ProfileState } from '@/shared/types/profile';
import { model, sculpt, type Form } from '@stories/ShinoSolidPrototype/body';
import { crazing } from '@stories/ShinoSolidPrototype/crazing';
import { glaze } from '@stories/ShinoSolidPrototype/glaze';

export function makeStudy(form: Form) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 1, 4000);
  const texture = crazing();
  const sculpture = new Mesh(sculpt(form), glaze(form, texture));
  scene.add(sculpture);
  let pose = '';
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    pose = '';
  });

  function artwork(state: ProfileState): ProfileSurface {
    return (ctx, frame, plane, labels) => {
      if (plane.number === 1) {
        const { width, height, cx, cy, scale, basis } = frame;
        const canvas = renderer.domElement;

        if (canvas.width !== ctx.canvas.width || canvas.height !== ctx.canvas.height) {
          renderer.setSize(ctx.canvas.width, ctx.canvas.height, false);
        }

        // Hover, tracing and selection only affect the inspection overlay.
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
        ].join(',');

        if (pose !== next) {
          align(camera, frame);
          renderer.render(scene, camera);
          pose = next;
        }

        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(scale, scale * basis.tilt);
        const shadow = ctx.createRadialGradient(0, 0, 45, 18, 0, 177);
        shadow.addColorStop(0, 'rgba(49,25,11,.84)');
        shadow.addColorStop(0.42, 'rgba(55,28,12,.42)');
        shadow.addColorStop(1, 'rgba(56,29,12,0)');
        ctx.fillStyle = shadow;
        ctx.fillRect(-180, -180, 390, 360);
        ctx.restore();
        ctx.drawImage(canvas, 0, 0, width, height);
        const trace = aromaTrace({ ...state, tracking: true, model, labels, style: 'shino' });

        if (trace) {
          for (const pair of trace.pairs) paintTrace(ctx, frame, pair, trace.ink);
        }
      }

      // Leave the glaze clear until inspection. All underlying targets stay live.
      if (!state.names && state.selection.kind === 'all') return () => {};
    };
  }
  return {
    artwork,
    dispose() {
      texture.dispose();
      sculpture.geometry.dispose();
      sculpture.material.dispose();
      renderer.dispose();
    },
  };
}
