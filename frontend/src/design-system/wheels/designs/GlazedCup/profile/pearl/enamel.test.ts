import { expect, test } from 'vitest';
import { profileTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import { glazedCup } from '@stories/profile/glazedCup';
import { profileGeometry } from '@/shared/models/profile';
import { glazeData, type Glaze } from '@/design-system/wheels/designs/GlazedCup/profile/contract';
import { enamel } from '@/design-system/wheels/designs/GlazedCup/profile/pearl/enamel';

const model = profileGeometry(glazedCup, 'flowing');
const size = 96;

function render(glaze: Glaze) {
  const pixels = new Uint8ClampedArray(4 * size * size);
  enamel(pixels, size, glaze);
  return pixels;
}

test('the grain, reflections and colored trails are deterministic and the outside is transparent', () => {
  const all = glazeData(model, { kind: 'all' });
  const picture = render(all);
  const renderedAgain = render(all);
  expect(picture.every((value, i) => value === renderedAgain[i])).toBe(true);
  expect(picture[3]).toBe(0);
  expect(picture[4 * (size / 2 + (size * size) / 2) + 3]).toBe(255);
  const colors = new Map(all.colors);
  colors.set('jasmine', '#4385a3');
  const edited = render({ ...all, colors });
  expect(picture.some((value, i) => value !== edited[i])).toBe(true);
});

test('one trail ends at the strongest visible pearl and shortens when filtered', () => {
  const all = glazeData(model, { kind: 'aroma', id: 'jasmine' });
  const strongest = glazeData(model, { kind: 'cell', id: 'jasmine', number: 3 });
  const first = glazeData(model, { kind: 'cell', id: 'jasmine', number: 1 });
  const empty = glazeData(model, { kind: 'group', number: 7 });
  const trail = render(all);
  const longest = render(strongest);
  const shorter = render(first);
  const blank = render(empty);
  expect(all.visible).toHaveLength(6);
  expect(trail.every((value, i) => value === longest[i])).toBe(true);

  // The halo cannot reach the five-strength endpoint from a level of three.
  const { x, z } = strongest.visible[0];
  const row = Math.floor(size * (0.5 + z / 356));
  const col = Math.floor(size * (0.5 + x / 356));
  const offset = 4 * (row * size + col);
  expect(shorter.slice(offset, offset + 4)).toEqual(blank.slice(offset, offset + 4));
  expect(longest.slice(offset, offset + 4)).not.toEqual(blank.slice(offset, offset + 4));

  const group = glazeData(model, { kind: 'group', number: 1 });
  const onlyFirst = glazeData(
    profileGeometry({ ...glazedCup, groups: glazedCup.groups.slice(0, 1) }, 'flowing'),
    { kind: 'all' },
  );
  const single = render(onlyFirst);
  expect(render(group).every((value, i) => value === single[i])).toBe(true);
});

test('empty and inner-only selections leave the well unpigmented', () => {
  const inner = profileGeometry({
    ...glazedCup,
    tree: profileTree,
    groups: [{ picks: ['taste-sweet', 'character-fresh'], fields: [] }],
  });
  const none = glazeData(model, { kind: 'group', number: 20 });
  const blank = render(none);
  const empty = glazeData(inner, { kind: 'all' });
  expect(empty.points).toHaveLength(0);
  expect(render(empty).every((value, i) => value === blank[i])).toBe(true);
});
