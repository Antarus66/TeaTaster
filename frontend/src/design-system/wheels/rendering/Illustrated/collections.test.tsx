import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import i18n from '@/shared/i18n';
import { AromaTree, layout } from '@/shared/models/wheel';
import { families } from '@/design-system/wheels/rendering/Illustrated/families';
import {
  flowingTree,
  profileTree,
} from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';

afterEach(cleanup);

test('published family keys retain their motif across installations, ordering and translations', () => {
  const reordered = new AromaTree({
    color: 'white',
    children:
      flowingTree.raw.children
        ?.map((node, index) => ({ ...node, id: 'new-' + index, en: 'Renamed ' + index }))
        .reverse() ?? [],
  });
  const expected = families(flowingTree, layout(flowingTree)).families.map((g) => g.motif);
  expect(new Set(expected).size).toBeGreaterThan(8);
  expect(families(reordered, layout(reordered)).families.map((g) => g.motif)).toEqual(
    [...expected].reverse(),
  );
});

for (const [name, tree, outer, inner] of [
  ['TeaWheel', flowingTree, 136, 0],
  ['TeaRoom', profileTree, 120, 22],
] as const) {
  test.each(['brush', 'lotus', 'ripple', 'folds'] as const)(
    name + ' / %s keeps selectable leaves, colors and translated labels',
    async (style) => {
      const languages = ['en', 'ua', 'cs'];
      const pick = vi.fn();
      const model = layout(tree);
      const leaves = [...model.outer, ...model.taste, ...model.character];
      expect(model.outer).toHaveLength(outer);
      expect(leaves).toHaveLength(outer + inner);
      const view = () => (
        <AppearanceContext.Provider value={{ style }}>
          <AromaCircle width={880} aromaTree={tree} onPick={pick} />
        </AppearanceContext.Provider>
      );

      for (const language of languages) {
        await i18n.changeLanguage(language);
        const { container, unmount } = render(view());
        const targets = container.querySelectorAll<SVGGElement>('[data-ring][role=button]');
        expect(targets.length).toBe(outer + inner);
        const actual = new Map(
          Array.from(targets, (el) => [
            el.dataset.id,
            [el.getAttribute('aria-label'), el.dataset.color],
          ]),
        );
        const expected = new Map(
          leaves.map((node) => [node.id, [node.label(language), node.getColor()]]),
        );
        expect(actual).toEqual(expected);
        const first = targets[0];
        fireEvent.keyDown(first, { key: 'Enter' });
        expect(pick).toHaveBeenLastCalledWith(leaves.find((leaf) => leaf.id === first.dataset.id));
        unmount();
      }
    },
    15000,
  );
}
