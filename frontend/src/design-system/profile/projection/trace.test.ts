import { expect, test, vi } from 'vitest';
import { designs, type DesignId } from '@/design-system/wheels';
import { aromaTrace } from '@/design-system/wheels/rendering/trace';
import { sceneGeometry, sceneLabels } from '@/design-system/wheels/rendering/scene';
import { initialCamera, projection, stops } from '@/design-system/profile/projection/projection';
import { paintTrace } from '@/design-system/profile/projection/trace';
import { glazeData } from '@/design-system/wheels/designs/GlazedCup/profile/contract';
import {
  minimalTree,
  profileTree,
} from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import { familyDrawing, layout, shinoAngles } from '@/shared/models/wheel';
import type { ProfileState } from '@/shared/types/profile';
import { editionSample } from '@stories/tasting/wheelCatalog';
import { profileState } from '@stories/profile/profileFixtures';
import { shinoData } from '@stories/profile/shino';
import { traceGroups } from '@stories/profile/trace';

const state: ProfileState = {
  ...profileState,
  view: 'tower',
  selection: { kind: 'aroma', id: 'moss' },
};

function sample(style: DesignId, groups = traceGroups) {
  const { tree, edition, revision } = editionSample(style);
  const face = familyDrawing(edition, revision);
  const data = { tree, groups, tracking: true };
  const model = sceneGeometry({ data, style, face });
  const labels = sceneLabels(model, 'en', style);
  return { ...state, tracking: true, model, labels, style, face };
}

test.each(designs)(
  '$name traces only the selected outer marks at adjacent heights',
  ({ style }) => {
    const input = sample(style);
    const pairs =
      input.face === 'flowing' ? glazeData(input.model, { kind: 'all' }).pairs : undefined;

    for (const [id, ends] of [
      ['moss', [2, 3, 6]],
      ['lemon', [2, 6]],
      ['coffee', []],
      ['jasmine', [2, 3, 4, 5, 6]],
    ] as const) {
      const trace = aromaTrace({ ...input, selection: { kind: 'aroma', id }, pairs });
      expect(trace?.pairs.map(({ to }) => to.number) ?? []).toEqual(ends);

      for (const { from, to } of trace?.pairs ?? []) {
        expect(from.id).toBe(id);
        expect(to.id).toBe(id);
        expect(from.number).toBe(Number(to.number) - 1);
        expect(input.model.planes.flatMap((p) => p.points)).toContain(from);
      }
    }

    const trace = aromaTrace(input);

    if (style === 'shino') {
      expect(trace?.pairs[0].from.angle).toBe(shinoAngles(editionSample(style).tree).get('moss'));
    }

    if (style === 'citrus') expect(trace?.ink.body).toBe(input.labels.get('moss')?.color);
  },
);

test.each(['lotus', 'brush', 'ripple', 'folds'] as const)(
  '%s follows the collection after a wheel switch',
  (style) => {
    const input = sample(style);
    const model = sceneGeometry({
      style,
      data: { tracking: true, tree: profileTree, groups: traceGroups },
    });
    const labels = sceneLabels(model, 'ua', style);
    const switched = aromaTrace({ ...input, model, labels });
    const mark = model.planes[0].points.find((p) => p.id === 'moss');
    expect(switched?.pairs[0].from).toBe(mark);
    expect(mark?.angle).not.toBe(aromaTrace(input)?.pairs[0].from.angle);
    expect(labels.get('moss')?.color).toBe(
      layout(profileTree)
        .outer.find((p) => p.id === 'moss')
        ?.getColor(),
    );

    if (style !== 'ripple') expect(switched?.ink.body).toBe(labels.get('moss')?.color);
  },
);

test('legacy Minimalist uses its own pinned points and ink without the flowing face', () => {
  const input = sample('minimalist');
  const model = sceneGeometry({
    style: input.style,
    data: { tracking: true, tree: minimalTree, groups: traceGroups },
  });
  const labels = sceneLabels(model, 'en', input.style);
  const trace = aromaTrace({ ...input, face: undefined, model, labels });
  expect(trace?.pairs).toHaveLength(3);
  expect(trace?.ink).not.toEqual(aromaTrace(input)?.ink);
});

test('scope is independent of labels and excludes single observations, plans and untracked data', () => {
  const input = sample('classic');

  for (const selection of [
    { kind: 'all' },
    { kind: 'group', number: 1 },
    { kind: 'cell', number: 1, id: 'moss' },
  ] as const) {
    expect(aromaTrace({ ...input, selection })).toBeUndefined();
  }

  expect(aromaTrace({ ...input, tracking: false })).toBeUndefined();
  expect(aromaTrace({ ...input, view: 'profile' })).toBeUndefined();
  expect(aromaTrace({ ...input, view: 'wheel' })).toBeUndefined();
  expect(aromaTrace({ ...input, labels: new Map() })).toBeUndefined();
  expect(aromaTrace({ ...input, ...{ infusions: false } })?.pairs).toHaveLength(3);
});

test('removing and rescoring a middle occurrence replaces its two connections', () => {
  const groups = traceGroups.map((g) =>
    g.number === 2 ? { ...g, picks: g.picks.filter((id) => id !== 'moss') } : g,
  );
  expect(aromaTrace(sample('classic', groups))?.pairs.map((p) => p.to.number)).toEqual([6]);
  const restored = traceGroups.map((g) =>
    g.number === 2 ? { ...g, intensities: { ...g.intensities, moss: 5 as const } } : g,
  );
  const trace = aromaTrace(sample('classic', restored));
  expect(trace?.pairs[0].to.level).toBe(5);
  expect(trace?.pairs[1].from).toBe(trace?.pairs[0].to);
});

test('the three aligned strokes follow the camera, clip out the lower mark and restore the context', () => {
  const trace = aromaTrace(sample('classic'))!;
  const pair = trace.pairs[0];
  const bounds = { width: 390, height: 400, left: 0, top: 0 };
  const frame = projection(
    bounds,
    undefined,
    { ...initialCamera, zoom: 1.5, azimuth: 1 },
    stops.tower,
    state,
    425,
    6,
  );
  const widths: number[] = [];
  const ctx = {
    globalAlpha: 1,
    strokeStyle: '',
    lineWidth: 0,
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    rect: vi.fn(),
    moveTo: vi.fn(),
    arc: vi.fn(),
    clip: vi.fn(),
    lineTo: vi.fn(),
    stroke() {
      widths.push(this.lineWidth);
    },
  };
  const unit = Math.max(0.66, frame.scale) * 1.28;
  const from = frame.mark(pair.from);
  const to = frame.mark(pair.to);
  paintTrace(ctx, { ...frame, lift: 0 }, pair, trace.ink);
  expect(widths).toEqual([]);
  paintTrace(ctx, frame, pair, trace.ink);
  expect(widths).toEqual([3.4, 1.7, 0.65].map((w) => w * unit));
  expect(ctx.arc).toHaveBeenCalledWith(from.x, from.y, 3 * unit, 0, Math.PI * 2);
  expect(ctx.moveTo).toHaveBeenCalledWith(from.x, from.y);
  expect(ctx.lineTo).toHaveBeenCalledWith(to.x, to.y);
  expect(ctx.clip).toHaveBeenCalledWith('evenodd');
  expect(ctx.restore).toHaveBeenCalledOnce();
});

test('Shino feeds only measured Almond intervals to the kiln, up to 19 spans', () => {
  function pairs(groups: typeof shinoData.groups) {
    const model = sceneGeometry({ data: { ...shinoData, groups }, style: 'shino' });
    return (
      aromaTrace({
        ...state,
        selection: { kind: 'aroma', id: 'almond' },
        tracking: true,
        model,
        labels: sceneLabels(model, 'en', 'shino'),
        style: 'shino',
      })?.pairs ?? []
    );
  }
  expect(pairs(shinoData.groups).map(({ from, to }) => [from.number, to.number])).toEqual([
    [1, 2],
    [2, 3],
    [3, 4],
  ]);
  const dense = Array.from({ length: 20 }, (_, i) => ({
    ...shinoData.groups[i % 4],
    number: i + 1,
  }));
  expect(pairs(dense)).toHaveLength(19);
  const gap = dense.map((group) => (group.number === 10 ? { ...group, picks: [] } : group));
  expect(pairs(gap).map(({ to }) => to.number)).toEqual(
    dense
      .slice(1)
      .map((group) => group.number)
      .filter((number) => number !== 10 && number !== 11),
  );
  expect(pairs([])).toHaveLength(0);
});
