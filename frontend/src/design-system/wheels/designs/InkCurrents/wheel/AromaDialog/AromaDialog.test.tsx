import { act, cleanup, fireEvent, render, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import i18n from '@/shared/i18n';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import { flowingTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import { AromaTree } from '@/shared/models/wheel';

afterEach(cleanup);

it('opens without editing, sends each action once and updates the open translated group', async () => {
  await i18n.changeLanguage('en');
  const pick = vi.fn();
  const change = vi.fn();
  function editable(selected: string[], tree = flowingTree) {
    return (
      <AppearanceContext.Provider value={{ style: 'brush' }}>
        <AromaCircle
          width={358}
          aromaTree={tree}
          onPick={pick}
          selected={selected}
          intensity={{ change }}
        />
      </AppearanceContext.Provider>
    );
  }
  const view = render(editable([]));
  expect(view.container.querySelectorAll('[data-category][role=button]')).toHaveLength(32);
  expect(view.container.querySelector('[data-ring]')).toBeNull();
  const group = view.getByRole('button', { name: 'Garden flowers' });
  group.focus();
  fireEvent.keyDown(group, { key: ' ' });
  const dialog = view.getByRole('dialog', { name: 'Garden flowers' });
  const choices = within(dialog);
  expect(Array.from(dialog.querySelectorAll('[data-aroma]'), (b) => b.textContent)).toEqual([
    'Lilac',
    'Rose',
    'Jasmine',
    'Orchid',
  ]);
  expect(pick).not.toHaveBeenCalled();
  expect(change).not.toHaveBeenCalled();
  const rose = choices.getByRole('button', { name: 'Rose' });
  fireEvent.click(rose);
  expect(pick).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ id: 'rose' }));
  view.rerender(editable(['rose']));
  expect(rose.getAttribute('aria-pressed')).toBe('true');
  expect(group.querySelector('circle')).not.toBeNull();
  fireEvent.keyDown(rose, { key: '4' });
  expect(change).toHaveBeenCalledExactlyOnceWith('rose', 4);
  fireEvent.keyDown(rose, { key: '0' });
  expect(change).toHaveBeenLastCalledWith('rose', undefined);
  expect(pick).toHaveBeenCalledTimes(1);
  view.rerender(editable([]));
  expect(group.querySelector('circle')).toBeNull();
  await act(async () => {
    await i18n.changeLanguage('ua');
  });
  expect(view.getByRole('dialog', { name: 'Садові квіти' })).toBe(dialog);
  expect(rose.textContent).toBe('Троянда');
  view.rerender(editable([], new AromaTree({ ...flowingTree.raw })));
  expect(view.queryByRole('dialog')).toBeNull();
});

it('shows only filtered saved strengths, with no invented score for All infusions', async () => {
  await i18n.changeLanguage('en');
  const picks = ['rose', 'jasmine'];
  const infusion = { number: 1, fields: [], picks, intensities: { rose: 3 as const } };
  function result(all: boolean) {
    return (
      <AppearanceContext.Provider value={{ style: 'brush' }}>
        <AromaCircle
          width={620}
          aromaTree={flowingTree}
          selected={picks}
          infusion={all ? undefined : infusion}
        />
      </AppearanceContext.Provider>
    );
  }
  const view = render(result(false));
  fireEvent.click(view.getByRole('button', { name: 'Garden flowers, selected' }));
  const dialog = view.getByRole('dialog');
  expect(within(dialog).getAllByRole('button')).toHaveLength(1);
  expect(dialog.querySelector('[data-aroma=rose]')?.textContent).toContain('Intensity 3 of 5');
  expect(dialog.querySelector('[data-aroma=jasmine]')?.textContent).toContain('Not set');
  view.rerender(result(true));
  expect(dialog.querySelector('small')).toBeNull();
  expect(dialog.querySelectorAll('[data-picked=true]')).toHaveLength(2);
  view.rerender(<AromaCircle width={620} aromaTree={flowingTree} />);
  expect(view.queryByRole('dialog')).toBeNull();
});

it('returns slider focus to the aroma or its group when the wheel resizes', async () => {
  await i18n.changeLanguage('en');

  function editable(width: number) {
    return (
      <AppearanceContext.Provider value={{ style: 'brush' }}>
        <AromaCircle
          width={width}
          aromaTree={flowingTree}
          onPick={vi.fn()}
          selected={[]}
          intensity={{ change: vi.fn() }}
        />
      </AppearanceContext.Provider>
    );
  }

  const view = render(editable(840));
  const rose = view.getByRole('button', { name: 'Rose' });
  rose.focus();
  fireEvent.keyDown(rose, { key: 'Enter' });
  expect(document.activeElement).toBe(view.getByRole('slider'));
  fireEvent(window, new Event('resize'));
  expect(document.activeElement).toBe(rose);
  expect(view.queryByRole('slider')).toBeNull();

  fireEvent.keyDown(rose, { key: 'Enter' });
  expect(document.activeElement).toBe(view.getByRole('slider'));
  view.rerender(editable(358));
  expect(view.queryByRole('slider')).toBeNull();
  expect(document.activeElement).toBe(view.getByRole('button', { name: 'Garden flowers' }));
});
