import { BufferGeometry, CanvasTexture, MeshPhysicalMaterial } from 'three';
import type * as Three from 'three';
import { afterEach, expect, test, vi } from 'vitest';
import { glazedCup } from '@stories/profile/glazedCup';
import { glazeData } from '@/design-system/wheels/designs/GlazedCup/profile/contract';
import { createTower } from '@/design-system/wheels/designs/GlazedCup/profile/ribbons';
import { initialCamera, projection } from '@/design-system/profile/projection/projection';
import { profileGeometry } from '@/shared/models/profile';

const gpu = vi.hoisted(() => ({
  initialize: vi.fn(),
  compile: vi.fn(async () => {}),
  resize: vi.fn(),
  render: vi.fn(),
  dispose: vi.fn(),
}));

// Keep the real camera, meshes and resources. Only the GPU driver is absent in jsdom.
vi.mock('three', async (importOriginal) => ({
  ...(await importOriginal<typeof Three>()),
  WebGLRenderer: class {
    constructor() {
      gpu.initialize();
    }

    debug = {};
    compileAsync = gpu.compile;
    setDrawingBufferSize = gpu.resize;
    render = gpu.render;
    dispose = gpu.dispose;
  },
}));

afterEach(() => {
  vi.restoreAllMocks();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

const model = profileGeometry(glazedCup, 'flowing');
const all = glazeData(model, { kind: 'all' });
const well = document.createElement('canvas');

function frame(azimuth = initialCamera.azimuth, width = 400, height = 600) {
  const rect = { width, height, top: 0, left: 0 };
  return projection(
    rect,
    rect,
    { ...initialCamera, azimuth },
    2410,
    {
      view: 'tower',
      selection: all.selection,
      names: true,
      infusions: true,
      panel: 'table',
    },
    425,
    6,
  );
}

function surface(supported = true) {
  const canvas = document.createElement('canvas');
  const getContext = vi.fn(() => (supported ? { createVertexArray: vi.fn() } : null));
  Object.defineProperty(canvas, 'getContext', { value: getContext });
  return canvas;
}

test('repeated mounts reuse resources while orbiting, skip idle frames and release each allocation once', () => {
  const disposeGeometry = vi.spyOn(BufferGeometry.prototype, 'dispose');
  const disposeMaterial = vi.spyOn(MeshPhysicalMaterial.prototype, 'dispose');
  const disposeTexture = vi.spyOn(CanvasTexture.prototype, 'dispose');
  const failed = vi.fn();
  const canvas = surface();
  const listen = vi.spyOn(canvas, 'addEventListener');
  const remove = vi.spyOn(canvas, 'removeEventListener');

  for (let i = 0; i < 3; i++) {
    const tower = createTower(canvas, failed);
    tower.draw(frame(), all, well);
    tower.draw(frame(), all, well);
    tower.draw(frame(0.9), all, well);
    expect(disposeTexture).toHaveBeenCalledTimes(2 * i);
    tower.draw(
      frame(0.9),
      glazeData(model, { kind: 'group', number: 3 }),
      document.createElement('canvas'),
    );
    expect(disposeTexture).toHaveBeenCalledTimes(2 * i + 1);
    tower.dispose();
    tower.dispose();
    tower.draw(frame(), all, well);
    canvas.dispatchEvent(new Event('webglcontextlost'));
  }

  expect(failed).not.toHaveBeenCalled();
  expect(listen.mock.calls).toEqual(remove.mock.calls);
  expect(remove).toHaveBeenCalledTimes(3);
  expect(gpu.initialize).toHaveBeenCalledTimes(3);
  expect(gpu.render).toHaveBeenCalledTimes(9);
  expect(gpu.resize).toHaveBeenCalledTimes(3);
  expect(gpu.dispose).toHaveBeenCalledTimes(3);
  expect(disposeTexture).toHaveBeenCalledTimes(6);
  const pieceCount = 3 * (all.pairs.length * 2 + 2 * 3);
  expect(disposeGeometry).toHaveBeenCalledTimes(pieceCount);
  expect(disposeMaterial).toHaveBeenCalledTimes(pieceCount);
});

test('density is limited on high-resolution screens and oversized stages', () => {
  vi.stubGlobal('devicePixelRatio', 4);
  const tower = createTower(surface(), vi.fn());
  tower.draw(frame(0, 0, 0), all, well);
  expect(gpu.render).not.toHaveBeenCalled();
  tower.draw(frame(), all, well);
  expect(gpu.resize).toHaveBeenLastCalledWith(400, 600, 2);
  tower.draw(frame(0, 4000, 4000), all, well);
  expect(gpu.resize).toHaveBeenLastCalledWith(4000, 4000, 0.5);
  tower.dispose();
});

test.each(['missing context', 'initialization error'])('%s returns an inert tower', (reason) => {
  const failed = vi.fn();

  if (reason === 'initialization error') {
    gpu.initialize.mockImplementationOnce(() => {
      throw Error('initialization');
    });
  }

  const canvas = surface(reason !== 'missing context');
  const tower = createTower(canvas, failed);
  tower.draw(frame(), all, well);
  canvas.dispatchEvent(new Event('webglcontextlost'));
  tower.dispose();
  expect(failed).toHaveBeenCalledOnce();
  expect(gpu.render).not.toHaveBeenCalled();
});

test.each(['context loss', 'draw error'])(
  '%s retires the tower, listeners and texture before reporting once',
  (reason) => {
    const disposeTexture = vi.spyOn(CanvasTexture.prototype, 'dispose');
    const canvas = surface();
    const remove = vi.spyOn(canvas, 'removeEventListener');
    const failed = vi.fn();
    const tower = createTower(canvas, failed);

    if (reason === 'draw error') {
      gpu.render.mockImplementationOnce(() => {
        throw Error('render');
      });
    }

    tower.draw(frame(), all, well);
    canvas.dispatchEvent(new Event('webglcontextlost'));
    canvas.dispatchEvent(new Event('webglcontextlost'));
    tower.draw(frame(-1), all, well);
    tower.dispose();

    expect(gpu.render).toHaveBeenCalledOnce();
    expect(gpu.dispose).toHaveBeenCalledOnce();
    expect(remove).toHaveBeenCalledOnce();
    expect(disposeTexture).toHaveBeenCalledOnce();
    expect(failed).toHaveBeenCalledOnce();
    expect(gpu.dispose).toHaveBeenCalledBefore(failed);
  },
);

test('the first flat frame prepares the tower once without drawing an invisible layer', () => {
  const failed = vi.fn();
  const tower = createTower(surface(), failed);
  const flat = { ...frame(), lift: 0 };
  tower.draw(flat, all, well);
  tower.draw(flat, all, well);
  expect(gpu.compile).toHaveBeenCalledOnce();
  expect(gpu.render).not.toHaveBeenCalled();
  tower.draw({ ...frame(), lift: 0.5 }, all, well);
  expect(gpu.resize).toHaveBeenLastCalledWith(400, 600, Math.sqrt(160_000 / (400 * 600)));
  tower.draw(frame(), all, well);
  expect(gpu.resize).toHaveBeenLastCalledWith(400, 600, 1);
  expect(gpu.render).toHaveBeenCalledTimes(2);
  tower.dispose();
  expect(failed).not.toHaveBeenCalled();
});
