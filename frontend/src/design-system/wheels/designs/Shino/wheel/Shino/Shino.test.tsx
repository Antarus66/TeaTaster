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

it('opens one editor for a compact aroma and commits each digit once', () => {
  const change = vi.fn();
  const pick = vi.fn();
  const view = render(
    <AppearanceContext.Provider value={{ style: 'shino' }}>
      <ShelfScope>
        <AromaCircle width={620} aromaTree={shinoTree} onPick={pick} intensity={{ change }} />
        <ShinoShelf />
      </ShelfScope>
    </AppearanceContext.Provider>,
  );
  fireEvent.click(view.container.querySelector('[data-tier=group]')!);
  const note = view.container.querySelector<HTMLButtonElement>('[data-list-note]')!;
  fireEvent.click(note);
  expect(pick).toHaveBeenCalledTimes(1);
  expect(view.getAllByRole('slider')).toHaveLength(1);
  fireEvent.keyDown(note, { key: '3' });
  expect(change).toHaveBeenCalledTimes(1);
  expect(change).toHaveBeenCalledWith(note.dataset.id, 3);
});
