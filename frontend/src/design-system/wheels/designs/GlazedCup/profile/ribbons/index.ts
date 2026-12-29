import { WebGLRenderer } from 'three';
import type { CreateTower, Tower } from '@/design-system/wheels/designs/GlazedCup/profile/contract';
import type { Projection } from '@/design-system/profile/projection/projection';
import { align, Sculpture } from '@/design-system/wheels/designs/GlazedCup/profile/ribbons/scene';

function density({ width, height, lift }: Projection) {
  // Reserve the full resolution for inspection. During the lift only the
  // translucent pottery scales down. Labels, hit targets and pearls stay crisp.
  const budget = lift > 0 && lift < 1 ? 160_000 : 4_000_000;
  return Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(budget / (width * height)));
}

function sameFrame(a: Projection | undefined, b: Projection) {
  return (
    a &&
    a.width === b.width &&
    a.height === b.height &&
    a.cx === b.cx &&
    a.cy === b.cy &&
    a.scale === b.scale &&
    a.basis.cosine === b.basis.cosine &&
    a.basis.sine === b.basis.sine &&
    a.basis.tilt === b.basis.tilt &&
    a.basis.rise === b.basis.rise
  );
}

function mount(canvas: HTMLCanvasElement, renderer: WebGLRenderer, failed: () => void): Tower {
  const work = new Sculpture();
  let last: Projection | undefined;
  let ratio = 0;
  let disposed = false;

  function dispose() {
    if (disposed) return;

    disposed = true;
    canvas.removeEventListener('webglcontextlost', fail);
    work.dispose();
    renderer.dispose();
  }

  function fail() {
    if (disposed) return;

    dispose();
    failed();
  }

  canvas.addEventListener('webglcontextlost', fail);
  renderer.debug.onShaderError = () => {
    throw Error('Glaze shader failed');
  };

  return {
    dispose,
    draw(frame, glaze, well) {
      if (disposed || frame.width <= 0 || frame.height <= 0) return;

      try {
        const { width, height } = frame;
        const next = density(frame);
        const resize = next !== ratio || width !== last?.width || height !== last?.height;

        const changed = work.update(glaze, well, frame.lift < 1);

        // Compile in parallel with the flat part of the transition. Leave the
        // visible plan to the 2D painter and skip hidden full-size draws.
        if (frame.lift === 0) {
          if (changed) void renderer.compileAsync(work.scene, work.camera).catch(fail);

          return;
        }

        if (!changed && !resize && sameFrame(last, frame)) return;

        if (resize) renderer.setDrawingBufferSize(width, height, next);

        align(work.camera, frame);
        renderer.render(work.scene, work.camera);
        last = frame;
        ratio = next;
      } catch {
        fail();
      }
    },
  };
}

// Lazy browser-only entry. One owner per mounted canvas calls draw on changes and
// dispose on unmount. Context loss retires this tower and hands control back to
// the caller's 2D fallback. The caller retains the original well canvas.
export const createTower: CreateTower = (canvas, failed) => {
  const options = { alpha: true, antialias: true, preserveDrawingBuffer: true };
  let renderer: WebGLRenderer | undefined;

  try {
    const context = canvas.getContext('webgl2', options);

    if (!context || !('createVertexArray' in context)) throw Error('WebGL2 unavailable');

    renderer = new WebGLRenderer({ canvas, context, ...options });
    return mount(canvas, renderer, failed);
  } catch {
    renderer?.dispose();
    failed();
    return { draw() {}, dispose() {} };
  }
};
