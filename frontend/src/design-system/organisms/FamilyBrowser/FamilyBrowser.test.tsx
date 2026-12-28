import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import i18n from '@/shared/i18n';
import { FamilyBrowser } from '@/design-system/organisms/FamilyBrowser/FamilyBrowser';
import { FlowingProvider } from '@/design-system/organisms/FamilyBrowser/FlowingProvider';
import { flowingTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';

afterEach(cleanup);

it('inspects without recording and routes each pick or strength gesture once', async () => {
  await i18n.changeLanguage('en');
  const pick = vi.fn();
  const change = vi.fn();
  const view = render(
    <FlowingProvider>
      <FamilyBrowser tree={flowingTree} selected={['lemon']} onPick={pick} intensity={{ change }} />
    </FlowingProvider>,
  );
  const select = view.getByRole('combobox');
  const fruit = () => fireEvent.change(select, { target: { value: 'family-3' } });
  fruit();
  fireEvent.click(view.getByRole('button', { name: 'Orchard fruit' }));
  expect(pick).not.toHaveBeenCalled();
  const pear = view.getByRole('button', { name: 'Pear' });
  fireEvent.click(pear);
  expect(pick).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ id: 'pear' }));
  fireEvent.keyDown(pear, { key: '5' });
  expect(change).toHaveBeenCalledExactlyOnceWith('pear', 5);
  fireEvent.keyDown(pear, { key: '0' });
  expect(change).toHaveBeenLastCalledWith('pear', undefined);
  expect(pick).toHaveBeenCalledTimes(1);
  fireEvent.keyDown(pear, { key: 'Escape' });
  expect(document.activeElement).toBe(select);
  expect(view.queryByRole('group')).toBeNull();
  fruit();
  expect(view.getByRole('button', { name: 'Orchard fruit' }).getAttribute('aria-pressed')).toBe(
    'true',
  );
});

it.each(['en', 'ua', 'cs'])('provides all 136 read-only aromas in %s', async (language) => {
  await i18n.changeLanguage(language);
  const view = render(
    <FlowingProvider>
      <FamilyBrowser tree={flowingTree} selected={[]} />
    </FlowingProvider>,
  );
  let count = 0;

  for (const family of flowingTree.children) {
    fireEvent.change(view.getByRole('combobox'), { target: { value: family.id } });
    expect(view.container.querySelector('[data-strength-id]')).toBeNull();
    count += view.container.querySelectorAll('[data-picked]').length;
  }

  expect(count).toBe(136);
});
