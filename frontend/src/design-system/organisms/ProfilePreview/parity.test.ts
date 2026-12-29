import { expect, it } from 'vitest';

import { designs } from '@/design-system/wheels';
import { sceneGeometry, sceneLabels } from '@/design-system/wheels/rendering/scene';
import { familyDrawing, layout, profileTree, type FaceDrawing } from '@/shared/models/wheel';
import type { RawAroma } from '@/shared/types/wheel';
import { editionSample } from '@stories/tasting/wheelCatalog';

function flatFace(root: { color: string; children?: RawAroma[] }) {
  const slots: FaceDrawing['slots'][number][] = [];
  const bands: FaceDrawing['bands'][number][] = [];

  function visit(items: RawAroma[], depth: number) {
    for (const node of items) {
      const { children, kind, ...info } = node;

      if (kind === 'leaf') {
        slots.push(info);
        continue;
      }

      const span = { ...info, start: slots.length, depth, end: 0 };
      bands.push(span);
      visit(children ?? [], depth + 1);
      span.end = slots.length;
    }
  }

  visit(root.children ?? [], 0);
  return { slots, bands, color: root.color };
}

it.each(designs)(
  'preserves $style positions and pigments on a renamed publication',
  ({ style }) => {
    const { tree, edition, revision } = editionSample(style);
    const pin = { id: 20, revision, edition: { ...edition, name: 'Private spring' } };
    const copy = profileTree(flatFace(tree.raw), pin);
    const { outer } = layout(tree);
    const id = outer[0].id;
    const groups = [
      { number: 1, picks: [id, outer[3].id], intensities: { [id]: 2 as const }, fields: [] },
      { number: 3, picks: [id], intensities: { [id]: 5 as const }, fields: [] },
    ];
    const render = (source: typeof tree) =>
      sceneGeometry({
        style,
        face: familyDrawing(pin.edition, revision),
        data: { tree: source, groups, tracking: true },
      });
    const result = render(copy);
    const reference = render(tree);
    expect(result.planes).toEqual(reference.planes);
    expect(result.outer.map((leaf) => leaf.id)).toEqual(reference.outer.map((leaf) => leaf.id));
    expect(sceneLabels(result, 'cs', style)).toEqual(sceneLabels(reference, 'cs', style));
  },
);

it('keeps retired slots and rejects crossed or omitted spans', () => {
  const { tree } = editionSample('classic');
  const model = flatFace(tree.raw);
  const pin = { id: 1, revision: 1 };
  const original = profileTree(model, pin);
  model.slots.reverse();
  expect(profileTree(model, pin).leaves()[0].id).toBe(original.leaves().at(-1)?.id);
  model.bands[0].end = model.slots.length + 1;
  expect(() => profileTree(model, pin)).toThrow('Invalid profile band');
});
