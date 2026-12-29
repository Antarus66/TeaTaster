import { afterEach, expect, test, vi } from 'vitest';
import { glazedCup } from '@stories/profile/glazedCup';
import { profileState } from '@stories/profile/profileFixtures';
import { profileGeometry } from '@/shared/models/profile';
import { glazeData } from '@/design-system/wheels/designs/GlazedCup/profile/contract';
import {
  hitTest,
  initialCamera,
  projection,
  stops,
} from '@/design-system/profile/projection/projection';
import {
  well,
  paintWell,
  paintPearls,
} from '@/design-system/wheels/designs/GlazedCup/profile/pearl';

afterEach(() => vi.restoreAllMocks());

const model = profileGeometry(glazedCup, 'flowing');
const all = glazeData(model, { kind: 'all' });
const labels = new Map(
  model.outer.map((leaf) => [leaf.id, { name: leaf.name, color: leaf.getColor() }]),
);
const viewport = { width: 960, height: 750, left: 0, top: 0 };
function frame(time: number, zoom = 1) {
  return projection(viewport, undefined, { ...initialCamera, zoom }, time, profileState, 425, 6);
}

function drawing() {
  const opacity: number[] = [];
  const image = vi.fn((size: number) => ({ data: new Uint8ClampedArray(size * size * 4) }));
  const addColorStop = vi.fn();
  const arc = vi.fn();
  const drawImage = vi.fn();
  const transform = vi.fn();
  const context = {
    arc,
    transform,
    drawImage,
    createRadialGradient: () => ({ addColorStop }),
    createImageData: image,
    putImageData: vi.fn(),
    beginPath: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    globalAlpha: 1,
    fill: vi.fn(),
    stroke() {
      opacity.push(context.globalAlpha);
    },
  };
  // Only the canvas operations exercised by these renderers are stubbed.
  const ctx = context as unknown as CanvasRenderingContext2D;
  const get = vi
    .spyOn(HTMLCanvasElement.prototype, 'getContext')
    .mockImplementation((kind) => (kind === '2d' ? ctx : null));
  return { ctx, get, opacity, arc, addColorStop, drawImage, image, transform };
}

test('a plan uses only 2D and exposes one hit per observation, independent of decorative highlights', () => {
  const { ctx, get, arc, addColorStop } = drawing();
  const texture = well(all, 40);
  const plan = frame(stops.profile);
  paintWell(ctx, plan, texture, 1);
  const marks = paintPearls(ctx, plan, all, labels);
  expect(get.mock.calls).toEqual([['2d']]);
  expect(marks).toHaveLength(39);
  expect(arc).toHaveBeenCalledTimes(4 * marks.length);
  expect(addColorStop).toHaveBeenCalledTimes(4 * marks.length);

  for (const [index, mark] of marks.entries()) {
    const point = all.points[index];
    expect(mark).toMatchObject({ ...plan.project(point), point, color: all.colors.get(point.id) });
    expect(arc.mock.calls[index * 4 + 1].slice(0, 2)).toEqual([mark.x, mark.y]);
  }

  const empty = glazeData(model, { kind: 'group', number: 20 });
  expect(paintPearls(ctx, plan, empty, labels)).toHaveLength(0);
});

test('coincident recorded and unset intensities retain both targets and focused cells take precedence', () => {
  const { ctx } = drawing();
  const row = { picks: ['moss'], fields: [] };
  const paired = profileGeometry(
    {
      ...glazedCup,
      groups: [
        { ...row, number: 1 },
        { ...row, number: 2, intensities: { moss: 4 } },
      ],
    },
    'flowing',
  );
  const plan = frame(stops.profile);
  const marks = paintPearls(ctx, plan, glazeData(paired, { kind: 'all' }), labels);
  expect(marks.map((mark) => mark.point.recorded)).toEqual([undefined, 4]);
  expect(marks[0]).toMatchObject({ x: marks[1].x, y: marks[1].y });
  const selection = { kind: 'cell', id: 'moss', number: 1 } as const;
  expect(hitTest(marks, marks[0], selection, false, false)).toBe(marks[0]);
  const cell = glazeData(paired, selection);
  const focused = paintPearls(ctx, plan, cell, labels);
  expect(focused.map((mark) => mark.point.number)).toEqual([1]);
});

test('inactive measurements are hidden in plan and subdued below the focused pearl in the tower', () => {
  const { ctx, opacity, arc } = drawing();
  const cell = glazeData(model, { kind: 'cell', id: 'jasmine', number: 2 });
  const tower = frame(stops.tower);
  const marks = paintPearls(ctx, tower, cell, labels);
  expect(marks).toHaveLength(39);
  expect(marks.at(-1)?.point).toBe(cell.visible[0]);
  expect(opacity.slice(0, -1).every((alpha) => alpha === 0.15)).toBe(true);
  expect(opacity.at(-1)).toBe(1);
  expect(arc.mock.calls.at(-3)?.[2]).toBeGreaterThan(arc.mock.calls[1][2]);
  const plan = paintPearls(ctx, frame(stops.profile), cell, labels);
  expect(plan).toHaveLength(1);
  expect(plan[0].point).toBe(cell.visible[0]);
});

test('camera pose, hover and lift use the same texture and the projected ground basis', () => {
  const { ctx, image, drawImage, transform } = drawing();
  const texture = well(all, 56);

  for (const time of [stops.profile, 1600, stops.tower]) {
    const pose = frame(time, 1.35);
    const cached = well(all, 56);
    expect(cached).toBe(texture);
    paintWell(ctx, pose, cached, 0.5);
    expect(drawImage).toHaveBeenLastCalledWith(cached, -178, -178, 356, 356);
    const [a, b, c, d, e, f] = transform.mock.calls.at(-1) ?? [];
    const { x, z } = all.points[0];
    const ground = pose.project({ x, y: 0, z });
    expect(a * x + c * z + e).toBeCloseTo(ground.x, 9);
    expect(b * x + d * z + f).toBeCloseTo(ground.y, 9);
    const marks = paintPearls(ctx, pose, all, labels);
    expect(hitTest(marks, marks[0], all.selection, pose.lift > 0, false)).toBeDefined();
  }

  expect(image).toHaveBeenCalledTimes(1);
});

test('edits, filters, replacement palettes and bounded density replace the cached surface', () => {
  const { image } = drawing();
  const texture = well(all, 64);
  const group = glazeData(model, { kind: 'group', number: 2 });
  expect(well(group, 64)).not.toBe(texture);
  const edited = glazeData(
    profileGeometry({ ...glazedCup, groups: glazedCup.groups.slice(1) }, 'flowing'),
    all.selection,
  );
  expect(well(edited, 64)).not.toBe(texture);
  const colors = new Map(all.colors);
  colors.set('moss', '#395540');
  expect(well({ ...all, colors }, 64)).not.toBe(texture);
  expect(well(all, 72)).not.toBe(texture);
  expect(image).toHaveBeenCalledTimes(5);
  const dense = glazeData(
    profileGeometry(
      { ...glazedCup, groups: [{ picks: model.outer.map((leaf) => leaf.id), fields: [] }] },
      'flowing',
    ),
    all.selection,
  );
  const bounded = well(dense, 4096);
  expect(bounded.width ** 2 * dense.strongest.length).toBeLessThanOrEqual(704 ** 2 * 12);
  expect(well(dense, 8192)).toBe(bounded);
});
