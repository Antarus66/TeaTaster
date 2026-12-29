import { expect, test, vi } from 'vitest';
import { initialCamera, projection, stops } from '@/design-system/profile/projection/projection';
import { paintWatercolor } from '@/design-system/wheels/designs/InkCurrents/profile/watercolor';
import { tokens } from '@/design-system/tokens';
import { profileGeometry } from '@/shared/models/profile';
import type { ProfilePoint, Selection } from '@/shared/types/profile';
import { profileFixtures, profileState } from '@stories/profile/profileFixtures';

const bounds = { width: 820, height: 800, top: 0, left: 0 };
const frameAt = (time: number, azimuth = initialCamera.azimuth) =>
  projection(bounds, bounds, { ...initialCamera, azimuth }, time, profileState, 425, 6);
const plan = frameAt(stops.profile);
const tower = frameAt(stops.tower);
const [sample, neighbor] = profileGeometry(profileFixtures.spring).planes[0].points;

function draw(
  points: readonly ProfilePoint[],
  frame = plan,
  selection: Selection = { kind: 'all' },
  color = '#f9cd84',
) {
  const marks = points.map((point) => ({ point, color, name: point.id, ...frame.project(point) }));
  const washes: number[] = [];
  const gradients: string[][] = [];
  const ctx = {
    save: vi.fn(),
    restore: vi.fn(),
    lineTo: vi.fn(),
    beginPath() {},
    closePath() {},
    stroke() {},
    globalAlpha: 1,
    fill() {
      washes.push(this.globalAlpha);
    },
    createRadialGradient: vi.fn(() => {
      const colors: string[] = [];
      gradients.push(colors);
      return { addColorStop: (_offset: number, value: string) => colors.push(value) };
    }),
  };
  const before = structuredClone(marks);
  paintWatercolor(Object.assign(Object.create(null), ctx), frame, marks, selection, 1);
  expect(marks).toEqual(before);
  return { ctx, washes, gradients };
}

test.each(['#ffe699', '#302121', '#4b9251'])('the wash keeps the pinned pigment %s', (color) => {
  const { ctx, gradients } = draw([sample], plan, { kind: 'all' }, color);
  expect(gradients.at(-1)).toEqual([
    `rgb(from ${color} r g b / 0)`,
    `rgb(from ${color} r g b / 0.38)`,
    color,
  ]);
  expect(gradients.map((g) => g.at(-1))).toContain(tokens.color.panel);
  expect(gradients.flat().join(' ')).not.toContain(tokens.color.green);
  expect(ctx.save).toHaveBeenCalledBefore(ctx.createRadialGradient);
  expect(ctx.restore).toHaveBeenCalledOnce();
  expect(ctx.restore.mock.invocationCallOrder[0]).toBeGreaterThan(
    ctx.lineTo.mock.invocationCallOrder.at(-1)!,
  );
});

test('ribbon tips stay on their measurement through orbit', () => {
  for (const azimuth of [-1.4, 0, 1.4]) {
    const frame = frameAt(stops.tower, azimuth);
    const { ctx } = draw([sample], frame);
    const tip = frame.project(sample);
    expect(ctx.lineTo).toHaveBeenCalledWith(tip.x, tip.y);
  }
});

test('coincident rated and unset fours share a wash until their layers separate', () => {
  const first = { ...sample, level: 4, recorded: undefined } as const;
  const third = { ...first, recorded: 4, number: 3, y: 170 } as const;
  const repeated = [first, third];
  expect(draw(repeated).washes).toEqual(draw([first]).washes);
  expect(draw([first, { ...third, level: 2 }]).washes).toHaveLength(4);
  const midway = draw(repeated, { ...tower, lift: 0.1 }).washes;
  expect(midway[2]).toBeCloseTo(midway[0] / 2);
  expect(draw(repeated, tower).washes).toEqual([0.96, 0.96, 0.96, 0.96]);
  const group = { kind: 'group', number: 3 } as const;
  expect(draw(repeated, plan, group).washes).toHaveLength(2);
  expect(draw(repeated, tower, group).washes[0]).toBeCloseTo(0.96 * 0.15);
  expect(draw([...repeated, neighbor], tower, { kind: 'aroma', id: first.id }).washes).toEqual([
    1, 1, 1, 1,
  ]);
});

test.each(['session', 'empty', 'inner', 'sparse'] as const)(
  'only actual tips receive washes in %s',
  (key) => {
    const points = profileGeometry(profileFixtures[key]).planes.flatMap((plane) => plane.points);
    expect(draw(points, tower).washes).toHaveLength(points.length * 2);
  },
);
