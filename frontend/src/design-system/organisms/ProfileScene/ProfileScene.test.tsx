import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import '@/shared/i18n';
import { flowingTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import { AromaTree } from '@/shared/models/wheel';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { profileFixtures, profileState } from '@stories/profile/profileFixtures';
import { profileGeometry, wheelSize } from '@/shared/models/profile';
import {
  hitTest,
  initialCamera,
  projection,
  stops,
  type Mark,
} from '@/design-system/profile/projection/projection';
import { levels } from '@/design-system/profile/projection/annotations';
import { paint } from '@/design-system/profile/projection/paint';
import { tokens } from '@/design-system/tokens';
import ProfileScene from '@/design-system/organisms/ProfileScene/ProfileScene';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const viewport = { width: 1020, height: 796, left: 14, top: 54 };
const wheel = { width: 840, height: 840, left: 300, top: 54 };
const at = (time: number) => projection(viewport, wheel, initialCamera, time, profileState, 425, 6);

it('fits the wheel first, moves points from their spokes, and projects all heights exactly onto the same plan', () => {
  const start = at(stops.wheel);
  expect(start.cx + viewport.left).toBe(720);
  expect(start.cy + viewport.top).toBe(474);
  expect(start.scale * wheelSize).toBeCloseTo(840, 10);
  const mid = at(stops.profile / 2);
  expect(mid.unfold).toBe(0.5);
  expect(mid.lift).toBe(0);
  const flat = at(stops.profile);
  const { planes } = profileGeometry(profileFixtures.spring);

  for (const point of planes.flatMap((p) => p.points)) {
    const origin = start.mark(point);
    expect(Math.hypot(origin.x - start.cx, origin.y - start.cy) / start.scale).toBeCloseTo(246);
    const projected = flat.mark(point);
    expect(projected).toEqual({
      x: flat.cx + flat.scale * point.x,
      y: flat.cy + flat.scale * point.z,
    });
    expect(flat.project({ ...point, y: 0 })).toEqual(projected);
  }

  expect(at((stops.profile + stops.tower) / 2).lift).toBe(0.5);
  expect(at(stops.tower).lift).toBe(1);
});

it('applies the SVG ground matrix to canvas points for every pose, aspect and camera zoom', () => {
  for (const time of [0, 325, 960, 1490, 2150, 2410]) {
    for (const bounds of [viewport, { ...viewport, width: 350, height: 302 }]) {
      const frame = projection(
        bounds,
        wheel,
        { tilt: 1.04, azimuth: 1.7, zoom: 1.3 },
        time,
        profileState,
        425,
        6,
      );
      const [a, b, c, d, tx, ty] = frame.matrix;
      const x = 127;
      const z = -30;
      const p = frame.project({ x, y: 0, z });
      expect(p.x).toBeCloseTo(((a * x + c * z) * 1060) / wheelSize + tx + bounds.width / 2, 9);
      expect(p.y).toBeCloseTo(((b * x + d * z) * 1060) / wheelSize + ty + bounds.height / 2, 9);
    }
  }
});

it('keeps the lone first contour, markers and infusion leader on the disk throughout lift', () => {
  const { planes } = profileGeometry(profileFixtures.levels);
  const [first] = planes;

  for (const time of [stops.profile, 1490, stops.tower]) {
    const camera = { ...initialCamera, azimuth: 1.7, zoom: 1.18 };
    const frame = projection(viewport, wheel, camera, time, profileState, first.height, 1);
    expect(first.outline.every((v) => v.y === 0)).toBe(true);

    for (const point of first.points) {
      expect(frame.mark(point)).toEqual(frame.project({ ...point, y: 0 }));
    }

    if (time === stops.tower) {
      expect(frame.cy).toBeCloseTo(viewport.height / 2 - 16 * frame.scale * Math.cos(camera.tilt));
      expect(levels(frame, planes, true)[0].anchor.y).toBe(frame.cy);
    }
  }
});

it.each(['levels', 'session'] as const)(
  'keeps live %s points and hit targets on the wheel through lift, rotation and reset',
  (fixture) => {
    const data = profileFixtures[fixture];
    const { planes } = profileGeometry(data, undefined, 'wheel');
    const [first] = planes;
    const rotated = { ...initialCamera, azimuth: 1.7, zoom: 1.18 };

    for (const [time, camera] of [
      [stops.profile, initialCamera],
      [1490, rotated],
      [stops.tower, rotated],
      [stops.tower, initialCamera],
    ] as const) {
      const frame = projection(
        viewport,
        wheel,
        camera,
        time,
        profileState,
        first.height,
        data.tracking ? 1 : 0,
      );
      expect(first.outline.every((v) => v.y === 0)).toBe(true);

      const marks = first.points.map((point) => ({
        ...frame.mark(point),
        point,
        name: point.id,
        color: tokens.color.paper,
      }));

      for (const mark of marks) {
        const ground = frame.project({ ...mark.point, y: 0 });
        expect(mark).toMatchObject(ground);
        expect(hitTest(marks, ground, profileState.selection, true, true)).toBe(mark);
      }
    }
  },
);

it('keeps projected tips independent of level and uses the complete alternate layout and label fitting', () => {
  const { tree, groups } = profileFixtures.levels;
  const { container, rerender } = render(
    <AromaCircle width={1060} aromaTree={tree!} projection selected={[...groups[0].picks]} />,
  );
  const svg = container.querySelector('svg')!;
  expect(svg.querySelectorAll('[data-ring=outer]')).toHaveLength(120);
  expect(svg.querySelector('circle')?.getAttribute('r')).toBe('965');
  expect(svg.querySelectorAll('[data-family] text[font-size="28"]')).toHaveLength(14);

  for (const id of ['0', '6', '9']) {
    const node = svg.querySelector('[data-id="' + id + '"]')!;
    const paths = node.querySelectorAll('path');
    expect(paths[0].getAttribute('d')).toMatch(/A995,995/);
    expect(paths[0].getAttribute('d')).toBe(paths[2].getAttribute('d'));
    expect(paths[0].getAttribute('fill-opacity')).toBe('.86');
    expect(node.querySelector('text')?.getAttribute('font-weight')).toBe('700');
  }

  expect(svg.querySelector('[data-selected=false] path')?.getAttribute('d')).toMatch(/A980,980/);
  const alternate = new AromaTree({
    color: tokens.color.muted,
    children: Array.from({ length: 220 }, (_, i) => ({
      id: String(i),
      kind: 'leaf',
      color: tokens.color.green,
      en: 'Long translated name',
      ua: 'Яскравий',
    })),
  });
  rerender(<AromaCircle width={1060} aromaTree={alternate} projection selected={['10']} />);
  expect(svg.querySelectorAll('[data-ring=outer]')).toHaveLength(220);
  expect(svg.querySelector('text')?.getAttribute('textLength')).toBe('247');
  expect(Number(svg.querySelector('text')?.getAttribute('font-size'))).toBeLessThan(22);
  expect(svg.querySelectorAll('[role=button]')).toHaveLength(0);
});

it('uses CSS-pixel distances on the boundary and prioritizes a focused occurrence only on ties', () => {
  const [lemon] = profileGeometry(profileFixtures.levels).planes[0].points;
  const a: Mark = { x: 60, y: 30, point: lemon, name: 'Lemon', color: tokens.color.paper };
  const b: Mark = { ...a, point: { ...lemon, number: 2 } };
  const selection = { kind: 'cell', number: 1, id: lemon.id } as const;

  for (const [tower, touch, r] of [
    [true, true, 24],
    [false, true, 24],
    [true, false, 20],
    [false, false, 22],
  ] as const) {
    expect(hitTest([a, b], { x: 60 + r, y: 30 }, selection, tower, touch)).toBe(a);
    expect(hitTest([a, b], a, selection, tower, touch, (point) => point === b.point)).toBe(b);
    expect(hitTest([b, a], { x: 60 + r, y: 30 }, selection, tower, touch)).toBe(a);
    expect(hitTest([a, b], { x: 60 + r + 0.01, y: 30 }, selection, tower, touch)).toBeUndefined();
    expect(hitTest([{ ...a, x: 59 }, b], { x: 60 + r, y: 30 }, selection, tower, touch)).toBe(b);
  }
});

it('draws the original tints, folded clips, intervening wash and name-only leaders', () => {
  const model = profileGeometry(profileFixtures.spring);
  const labels = new Map(
    model.outer.map((leaf) => [leaf.id, { name: leaf.name, color: leaf.getColor() }]),
  );
  const fills: string[] = [];
  const clip = vi.fn();
  const fillText = vi.fn();
  const ctx = new Proxy(
    {
      fill() {
        fills.push(ctx.fillStyle as string);
      },

      clip,
      fillText,
      measureText: () => ({ width: 55 }),
    },
    { get: (obj, key) => Reflect.get(obj, key) ?? (() => {}) },
  ) as unknown as CanvasRenderingContext2D;
  const tower = at(stops.tower);
  const marks = paint(ctx, tower, model, profileState, labels, []);
  expect(clip).toHaveBeenCalledTimes(6);
  expect(fills).toContain(labels.get('9')!.color);
  expect(fills.length).toBeGreaterThan(model.washes.flatMap((w) => w.tints).length);
  expect(marks).toHaveLength(42);
  expect(fillText.mock.calls.map(([name]) => name).sort()).toEqual(
    [...new Set(marks.map((m) => m.name))].sort(),
  );
  expect(marks.filter((m) => m.label)).toHaveLength(20);
  fillText.mockClear();
  paint(ctx, tower, model, { ...profileState, names: false }, labels, []);
  expect(fillText).not.toHaveBeenCalled();
  const flat = paint(
    ctx,
    at(stops.profile),
    model,
    { ...profileState, selection: { kind: 'group', number: 3 } },
    labels,
    [],
  );
  expect(flat).toHaveLength(8);
  expect(flat.every((m) => m.point.number === 3)).toBe(true);
});

it('keeps the original sparse heights and all twenty narrow-screen number targets reachable', () => {
  const { planes } = profileGeometry(profileFixtures.sparse);
  expect(levels(at(stops.tower), planes, true).map((slot) => slot.number)).toEqual([1, 3, 20]);
  const frame = projection(
    { ...viewport, width: 288, height: 206 },
    wheel,
    initialCamera,
    stops.tower,
    profileState,
    425,
    20,
  );
  const slots = levels(frame, profileGeometry(profileFixtures.many).planes, true);
  expect(slots).toHaveLength(20);

  for (const slot of slots) {
    expect(slot.size).toBeGreaterThanOrEqual(24);
    expect(slot.x + slot.size / 2).toBeLessThanOrEqual(frame.width);
    expect(slot.y - slot.size / 2).toBeGreaterThanOrEqual(0);
    expect(slot.y + slot.size / 2).toBeLessThanOrEqual(frame.height);
    expect(
      slots.every(
        (item) => item === slot || Math.hypot(slot.x - item.x, slot.y - item.y) >= slot.size - 1e-8,
      ),
    ).toBe(true);
  }
});

function mockStage() {
  const ctx = new Proxy(
    { measureText: () => ({ width: 45 }) },
    {
      get: (obj, key) => Reflect.get(obj, key) ?? (() => {}),
    },
  );
  vi.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(14, 54, 1020, 796),
  );
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    ctx as unknown as CanvasRenderingContext2D,
  );
}

it('keeps live session controls unnumbered', () => {
  mockStage();
  const { container } = render(
    <ProfileScene
      mode="live"
      data={profileFixtures.session}
      state={{ ...profileState, view: 'tower' }}
      dispatch={vi.fn()}
    />,
  );
  expect(container.querySelector('[data-ready="3d"]')).toBeTruthy();
  expect(container.querySelector('[data-level]')).toBeNull();
  expect(container.querySelectorAll('input[type="checkbox"]')).toHaveLength(1);
});

it('announces guidance only in settled 3D without taking focus from the camera', () => {
  mockStage();
  vi.stubGlobal('requestAnimationFrame', () => 87);
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  const scene = (view: 'tower' | 'profile') => (
    <ProfileScene
      mode="live"
      guidance="profile.addSecondInfusion"
      data={profileFixtures.levels}
      state={{ ...profileState, view }}
      dispatch={vi.fn()}
    />
  );
  const { container, rerender, getByRole } = render(scene('tower'));
  const canvas = container.querySelector('canvas')!;
  canvas.focus();
  const caption = getByRole('status');
  expect(caption.getAttribute('aria-live')).toBe('polite');
  expect(caption.textContent).toBe('Add a second infusion to see taste evolution in 3D.');
  const angle = canvas.parentElement?.dataset.angle;
  fireEvent.keyDown(canvas, { key: 'ArrowRight' });
  expect(canvas.parentElement?.dataset.angle).not.toBe(angle);
  fireEvent.keyDown(canvas, { key: 'Home' });
  expect(canvas.parentElement?.dataset.angle).toBe(angle);
  expect(document.activeElement).toBe(canvas);
  rerender(scene('profile'));
  expect(canvas.parentElement?.dataset.ready).toBe('moving');
  expect(container.contains(caption)).toBe(false);
});

it('releases pending pointer capture, observers, media listeners and animation frames on exit', () => {
  const remove = vi.fn();
  const stop = vi.fn();
  const cancel = vi.fn();
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: remove,
  }));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect = stop;
    },
  );
  vi.stubGlobal('requestAnimationFrame', () => 87);
  vi.stubGlobal('cancelAnimationFrame', cancel);
  const detach = vi.spyOn(window, 'removeEventListener');
  mockStage();
  const dispatch = vi.fn();
  const scene = (view: 'tower' | 'profile' | 'wheel') => (
    <ProfileScene
      data={profileFixtures.rated}
      state={{ ...profileState, view }}
      dispatch={dispatch}
    />
  );
  const { container, rerender, unmount } = render(scene('tower'));
  const canvas = container.querySelector('canvas')!;
  canvas.setPointerCapture = vi.fn();
  canvas.hasPointerCapture = () => true;
  canvas.releasePointerCapture = vi.fn();
  fireEvent.pointerDown(canvas, {
    pointerId: 5,
    pointerType: 'touch',
    isPrimary: true,
    button: 0,
    clientX: 21,
    clientY: 100,
  });
  expect(canvas.setPointerCapture).toHaveBeenCalledWith(5);
  fireEvent.pointerCancel(canvas, { pointerId: 5 });
  fireEvent.pointerUp(canvas, { pointerId: 5 });
  expect(canvas.releasePointerCapture).toHaveBeenCalledWith(5);
  const firstFinger = { pointerType: 'touch', pointerId: 8, isPrimary: true, button: 0 };
  const angle = canvas.parentElement?.dataset.angle;
  fireEvent.pointerDown(canvas, firstFinger);
  fireEvent.pointerDown(canvas, { ...firstFinger, pointerId: 9, isPrimary: false });
  fireEvent.pointerMove(canvas, { ...firstFinger, clientX: 65 });
  fireEvent.pointerUp(canvas, firstFinger);
  expect(canvas.releasePointerCapture).toHaveBeenCalledWith(8);
  expect(canvas.parentElement?.dataset.angle).toBe(angle);
  fireEvent.pointerDown(canvas, {
    pointerId: 6,
    pointerType: 'touch',
    isPrimary: true,
    button: 0,
    clientX: 21,
    clientY: 100,
  });
  rerender(scene('wheel'));
  expect(canvas.releasePointerCapture).toHaveBeenCalledWith(6);
  expect(dispatch).not.toHaveBeenCalled();
  unmount();
  expect(stop).toHaveBeenCalled();
  expect(remove).toHaveBeenCalledWith('change', expect.any(Function));
  expect(detach).toHaveBeenCalledWith('resize', expect.any(Function));
  expect(cancel).toHaveBeenCalledWith(87);
});

it('projects recorded mountain occurrences at the approved angles in both camera poses', () => {
  const data = {
    tree: flowingTree,
    tracking: true,
    groups: [
      { number: 1, picks: ['lemon', 'sample-2-8'], intensities: { lemon: 2 as const }, fields: [] },
      { number: 3, picks: ['lemon'], intensities: { lemon: 5 as const }, fields: [] },
    ],
  };
  const { planes, washes } = profileGeometry(data, 'cloudy-mountains');
  const [orchid, first] = planes[0].points;
  const [last] = planes[1].points;
  expect(orchid.recorded).toBeUndefined();
  expect((orchid.angle * 180) / Math.PI).toBeCloseTo(358.69375, 5);
  expect((first.angle * 180) / Math.PI).toBeCloseTo(18.58125, 5);
  expect(last.angle).toBe(first.angle);
  expect(first.radius / last.radius).toBeCloseTo(2 / 5);
  expect(planes.map((plane) => plane.number)).toEqual([1, 3]);
  expect(washes).toEqual([]);

  for (const pose of [stops.profile, stops.tower]) {
    const frame = projection(
      viewport,
      wheel,
      { tilt: 0.9, azimuth: 1.2, zoom: 1.3 },
      pose,
      profileState,
      170,
      2,
    );
    expect(frame.mark(first)).not.toEqual(frame.mark(last));
    expect(first.angle).toBe(last.angle);
  }
});

it('reserves room for All above twenty infusion markers on a short phone stage', () => {
  const data = {
    ...profileFixtures.spring,
    groups: Array.from({ length: 20 }, (_, i) => ({
      ...profileFixtures.spring.groups[0],
      number: i + 1,
    })),
  };
  const { planes } = profileGeometry(data);
  const frame = projection(
    { ...viewport, width: 320, height: 300 },
    wheel,
    initialCamera,
    stops.tower,
    profileState,
    planes.at(-1)!.height,
    planes.length,
  );
  const clearance = parseFloat(tokens.size.target);
  const markers = levels(frame, planes, true, clearance);
  expect(markers).toHaveLength(20);
  expect(Math.min(...markers.map((slot) => slot.y - slot.size / 2))).toBeGreaterThanOrEqual(
    clearance,
  );
  expect(Math.max(...markers.map((slot) => slot.y + slot.size / 2))).toBeLessThanOrEqual(
    frame.height,
  );
});
