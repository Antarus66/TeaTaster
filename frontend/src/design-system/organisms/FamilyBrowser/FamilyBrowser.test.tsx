import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import i18n from '@/shared/i18n';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import { FamilyBrowser } from '@/design-system/organisms/FamilyBrowser/FamilyBrowser';
import { FlowingProvider } from '@/design-system/organisms/FamilyBrowser/FlowingProvider';
import { flowingTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';

afterEach(cleanup);

it('inspects without recording and routes each pick or strength gesture once', async () => {
  await i18n.changeLanguage('en');
  const pick = vi.fn();
  const change = vi.fn();
  const view = render(
    <AppearanceContext.Provider value={{ style: 'minimalist', face: 'flowing' }}>
      <FlowingProvider width={358}>
        <AromaCircle width={358} aromaTree={flowingTree} face="flowing" />
        <FamilyBrowser
          tree={flowingTree}
          selected={['lemon']}
          onPick={pick}
          intensity={{ change }}
        />
      </FlowingProvider>
    </AppearanceContext.Provider>,
  );
  expect(view.queryByRole('combobox')).toBeNull();
  expect(view.container.querySelector('[data-family-browser]')).toBeNull();
  const fruit = view.getByRole('button', { name: 'Bright fruit' });
  fireEvent.click(fruit);
  const orchard = view.getByRole('button', { name: 'Garden fruit' });
  fireEvent.click(orchard);
  expect(pick).not.toHaveBeenCalled();
  const pear = view.getByRole('button', { name: 'Pear' });
  fireEvent.click(pear);
  expect(pick).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ id: 'pear' }));
  expect((view.getByRole('slider') as HTMLInputElement).value).toBe('4');
  fireEvent.keyDown(view.getByRole('slider'), { key: 'Escape' });
  expect(view.queryByRole('slider')).toBeNull();
  expect(document.activeElement).toBe(pear);
  fireEvent.keyDown(pear, { key: '5' });
  expect(change).toHaveBeenCalledExactlyOnceWith('pear', 5);
  fireEvent.keyDown(pear, { key: '0' });
  expect(change).toHaveBeenLastCalledWith('pear', undefined);
  expect(pick).toHaveBeenCalledTimes(1);
  fireEvent.keyDown(pear, { key: 'Escape' });
  expect(document.activeElement).toBe(orchard);
  expect(view.queryByRole('group')).toBeNull();
  fireEvent.click(fruit);
  expect(orchard.getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(fruit);
  expect(view.container.querySelector('[data-family-browser]')).toBeNull();
});

it('toggles on a short activation and opens strength on hold', async () => {
  await i18n.changeLanguage('en');
  const pick = vi.fn();
  const change = vi.fn();
  const view = render(
    <AppearanceContext.Provider value={{ style: 'minimalist', face: 'flowing' }}>
      <FlowingProvider width={358}>
        <AromaCircle width={358} aromaTree={flowingTree} face="flowing" />
        <FamilyBrowser
          tree={flowingTree}
          selected={[]}
          onPick={pick}
          intensity={{ change, mode: 'on-hold' }}
        />
      </FlowingProvider>
    </AppearanceContext.Provider>,
  );
  fireEvent.click(view.getByRole('button', { name: 'Bright fruit' }));
  fireEvent.click(view.getByRole('button', { name: 'Garden fruit' }));
  const pear = view.getByRole('button', { name: 'Pear' });
  fireEvent.click(pear);
  expect(pick).toHaveBeenCalledOnce();
  expect(view.queryByRole('slider')).toBeNull();

  vi.useFakeTimers();
  Object.defineProperty(document, 'elementFromPoint', { configurable: true, value: () => pear });
  fireEvent.pointerDown(pear, { isPrimary: true, button: 0, pointerId: 1 });
  act(() => vi.advanceTimersByTime(350));
  expect(view.getByRole('slider')).toBeTruthy();
  fireEvent.pointerUp(pear, { pointerId: 1 });
  fireEvent.click(pear, { detail: 1 });
  expect(pick).toHaveBeenCalledOnce();
  fireEvent.keyDown(view.getByRole('slider'), { key: '3' });
  expect(change).toHaveBeenCalledWith('pear', 3);

  fireEvent.pointerDown(pear, { isPrimary: true, button: 0, pointerId: 2 });
  act(() => vi.advanceTimersByTime(350));
  const range = view.getByRole('slider');
  const rail = range.parentElement!.querySelector('[aria-hidden] > div')!.parentElement!;
  const bounds = {
    x: 0,
    y: 0,
    left: 0,
    top: 0,
    right: 100,
    bottom: 20,
    width: 100,
    height: 20,
    toJSON: () => ({}),
  };
  vi.spyOn(range, 'getBoundingClientRect').mockReturnValue(bounds);
  vi.spyOn(rail, 'getBoundingClientRect').mockReturnValue(bounds);
  fireEvent.pointerMove(pear, { pointerId: 2, clientX: 60, clientY: 10 });
  fireEvent.pointerUp(pear, { pointerId: 2, clientX: 60, clientY: 10 });
  expect(change).toHaveBeenLastCalledWith('pear', 3);
  Reflect.deleteProperty(document, 'elementFromPoint');
  vi.useRealTimers();
});

it.each(['en', 'ua', 'cs'])('provides all 128 read-only aromas in %s', async (language) => {
  await i18n.changeLanguage(language);
  const view = render(
    <AppearanceContext.Provider value={{ style: 'minimalist', face: 'flowing' }}>
      <FlowingProvider width={358}>
        <AromaCircle width={358} aromaTree={flowingTree} face="flowing" />
        <FamilyBrowser tree={flowingTree} selected={[]} />
      </FlowingProvider>
    </AppearanceContext.Provider>,
  );
  let count = 0;

  for (const family of flowingTree.children) {
    fireEvent.click(view.container.querySelector('[data-id="' + family.id + '"]')!);
    expect(view.container.querySelector('[data-strength-id]')).toBeNull();
    expect(view.getByRole('region').tabIndex).toBe(0);
    count += view.container.querySelectorAll('[data-picked]').length;
  }

  expect(count).toBe(128);
});
