import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import '@/shared/i18n';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import { ShinoShelf } from '@/design-system';
import { ShelfScope } from '@/design-system/wheels/designs/Shino/wheel/Shino/browser/ShelfScope';
import { shinoTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';

afterEach(cleanup);

it('keeps Shino categories passive above 620px and restores focus after compact inspection', () => {
  const pick = vi.fn();
  const example = (width: number) => (
    <AppearanceContext.Provider value={{ style: 'shino' }}>
      <ShelfScope>
        <AromaCircle width={width} aromaTree={shinoTree} onPick={pick} />
        <ShinoShelf />
      </ShelfScope>
    </AppearanceContext.Provider>
  );
  const { container, rerender } = render(example(621));
  const labels = container.querySelectorAll('[data-category]');
  expect(labels).toHaveLength(48);

  for (const tier of labels) {
    expect(tier.getAttribute('role')).toBe('img');
    expect(tier.hasAttribute('tabindex')).toBe(false);
    expect(tier.hasAttribute('aria-pressed')).toBe(false);
    expect(tier.getAttribute('aria-label')).toBeTruthy();
  }

  for (const tier of [labels[0], labels[1]]) {
    fireEvent.click(tier);
    fireEvent.keyDown(tier, { key: 'Enter' });
    fireEvent.keyDown(tier, { key: ' ' });
  }

  expect(container.querySelector('[data-list-note]')).toBeNull();
  expect(pick).not.toHaveBeenCalled();
  rerender(example(620));
  const group = container.querySelector<SVGGElement>('[data-tier=group]')!;
  fireEvent.keyDown(group, { key: 'Enter' });
  const first = () => container.querySelector<HTMLButtonElement>('[data-list-note]')!;
  fireEvent.keyDown(first(), { key: 'Escape' });
  expect(document.activeElement).toBe(group);
  fireEvent.click(group);
  first().focus();
  const id = first().dataset.id;
  rerender(example(621));
  expect(container.querySelector('[data-list-note]')).toBeNull();
  expect(document.activeElement?.getAttribute('data-id')).toBe(id);
  expect(pick).not.toHaveBeenCalled();
});
