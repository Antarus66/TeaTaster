import { expect, test, vi } from 'vitest';
import { glazedCup } from '@stories/profile/glazedCup';
import { glazeData, type Tower } from '@/design-system/wheels/designs/GlazedCup/profile/contract';
import { initialCamera, projection } from '@/design-system/profile/projection/projection';
import { maxRadius, profileGeometry } from '@/shared/models/profile';
import type { ProfileState } from '@/shared/types/profile';

const model = profileGeometry(glazedCup, 'flowing');
const all = glazeData(model, { kind: 'all' });

test('Spring Mist keeps every measurement and only adjacent observations share a band', () => {
  expect(all.points).toHaveLength(39);
  expect(all.strongest).toHaveLength(9);
  expect(all.pairs).toHaveLength(29);
  expect(all.pairs.filter((p) => p.from.id === 'moss').map((p) => p.to.number)).toEqual([2, 3, 6]);
  const trace = glazeData(model, { kind: 'aroma', id: 'jasmine' });
  expect(trace.pairs.filter((p) => p.active)).toHaveLength(5);
  expect(trace.visible).toHaveLength(6);
  expect(trace.strongest[0].level).toBe(5);
  const group = glazeData(model, { kind: 'group', number: 1 });
  expect(group.strongest.find((p) => p.id === 'jasmine')?.level).toBe(3);
  expect(new Set(trace.visible.map((p) => p.angle)).size).toBe(1);
  expect(new Set(all.points.map((p) => p.radius))).toEqual(
    new Set([1, 2, 3, 4, 5].map((level) => (maxRadius * level) / 5)),
  );
});

test('missing levels, empty groups and unnumbered sets stay distinct', () => {
  const group = { picks: ['moss'], fields: [] };
  const groups = [
    { ...group, number: 1 },
    { ...group, number: 2, intensities: { moss: 4 as const } },
    { number: 3, picks: [], fields: [] },
    { ...group, number: 20 },
  ];
  const sparse = glazeData(profileGeometry({ ...glazedCup, groups }, 'flowing'), { kind: 'all' });
  expect(sparse.pairs).toHaveLength(1);
  expect(sparse.points.map((p) => p.recorded)).toEqual([undefined, 4, undefined]);
  expect(sparse.points[0].radius).toEqual(sparse.points[1].radius);
  expect(sparse.points[2].y).toBeCloseTo(sparse.points[1].y * 19);
  const session = glazeData(
    profileGeometry({ ...glazedCup, groups: [group], tracking: false }, 'flowing'),
    { kind: 'all' },
  );
  expect(session.points[0].number).toBeUndefined();
  expect(session.pairs).toEqual([]);
});

test('the tower and pearl painter share projected endpoints across the whole lift', () => {
  const state: ProfileState = {
    view: 'tower',
    selection: all.selection,
    names: true,
    infusions: true,
    panel: 'table',
  };
  const tower: Tower = {
    draw(frame, glaze) {
      for (const { from, to } of glaze.pairs) {
        for (const point of [from, to]) {
          expect(frame.mark(point)).toEqual(frame.project(point));
        }
      }
    },
    dispose: vi.fn(),
  };

  for (const [width, time] of [
    [320, 960],
    [390, 1610],
    [1080, 2410],
  ]) {
    const rect = { width, height: 700, left: 0, top: 0 };
    const camera = { ...initialCamera, zoom: 1.5, azimuth: 0.87 };
    tower.draw(
      projection(rect, rect, camera, time, state, 425, 6),
      all,
      document.createElement('canvas'),
    );
  }

  tower.dispose();
  expect(tower.dispose).toHaveBeenCalledOnce();
});
