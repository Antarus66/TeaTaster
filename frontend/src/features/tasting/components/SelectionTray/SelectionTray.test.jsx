import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import '@/shared/i18n';
import { SelectionTray } from '@/features/tasting/components/SelectionTray/SelectionTray';

afterEach(cleanup);

test('each occurrence announces its own intensity and the plain chip stays removable', () => {
  const items = [{ id: 'lemon', label: () => 'Lemon', getColor: () => 'yellow' }];
  const rows = [4, 2, undefined].map((value, i) => ({
    number: i + 1,
    current: i === 1,
    items,
    intensities: { lemon: value },
  }));
  const remove = vi.fn();
  const onCurrent = vi.fn();
  render(<SelectionTray rows={rows} remove={remove} onCurrent={onCurrent} />);
  expect(screen.getAllByRole('button', { name: /^Remove/ })).toHaveLength(3);
  expect(screen.getAllByRole('button', { name: /^Switch to infusion/ })).toHaveLength(2);
  fireEvent.click(screen.getByText('4'));
  expect(remove).not.toHaveBeenCalled();
  screen
    .getByRole('button', { name: 'Remove Lemon · Infusion 1 · Intensity 4 of 5 · Leading note' })
    .click();
  expect(remove).toHaveBeenCalledWith('lemon', 1);
  expect(onCurrent).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Switch to infusion 1' }));
  expect(onCurrent.mock.calls).toEqual([[1]]);
  expect(remove).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('button', { name: /Infusion 2 · Intensity 2/ })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Remove Lemon · Infusion 3' })).toBeTruthy();
});

test('removing a repeated choice returns focus to the next surviving action', async () => {
  const lemon = { id: 'lemon', label: () => 'Lemon', getColor: () => 'yellow' };
  const rows = [1, 2].map((number) => ({ number, items: [lemon], current: number === 2 }));
  const remove = vi.fn();
  const { rerender } = render(<SelectionTray onCurrent={vi.fn()} rows={rows} remove={remove} />);
  const first = screen.getByRole('button', { name: 'Remove Lemon · Infusion 1' });
  first.focus();
  fireEvent.click(screen.getAllByText('Lemon')[0]);
  expect(remove.mock.calls).toEqual([['lemon', 1]]);
  rerender(<SelectionTray onCurrent={vi.fn()} rows={rows.slice(1)} remove={remove} />);
  const second = screen.getByRole('button', { name: 'Remove Lemon · Infusion 2' });
  await waitFor(() => expect(document.activeElement).toBe(second));
  second.click();
  expect(remove).toHaveBeenLastCalledWith('lemon', 2);
  rerender(
    <SelectionTray
      onCurrent={vi.fn()}
      rows={[{ ...rows[1], items: [], temporary: true }]}
      remove={remove}
    />,
  );
  await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('region')));
  expect(screen.getByText(/Tap a flavor/)).toBeTruthy();
});

test('inspect inactive picks without activating or clearing the current prompt', () => {
  const rows = [
    {
      number: 1,
      current: false,
      items: [{ id: 'a', label: () => 'Lemon', getColor: () => 'white' }],
    },
    { number: 3, current: true, temporary: true, items: [] },
  ];
  const remove = vi.fn();
  const onToggle = vi.fn();
  const onCurrent = vi.fn();
  const props = { rows, onToggle, remove, onCurrent };
  const { rerender } = render(<SelectionTray {...props} expanded={new Set()} />);
  expect(screen.getByText('Infusion 3 · current')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Infusion 1' }));
  expect(onToggle).toHaveBeenCalledWith(1);
  rerender(<SelectionTray {...props} expanded={new Set([1])} />);
  fireEvent.click(screen.getByRole('button', { name: /Remove Lemon/ }));
  expect(remove).toHaveBeenCalledWith('a', 1);
  expect(onCurrent).not.toHaveBeenCalled();
  expect(screen.getByText(/Tap a flavor/)).toBeTruthy();
});

test('Flowing hues explains both inspection and intensity without requiring a radial target', () => {
  const rows = [{ number: 1, items: [], current: true, temporary: true }];
  render(<SelectionTray onCurrent={vi.fn()} withBrowser rows={rows} remove={vi.fn()} />);
  expect(screen.getByText('Open a family and choose an aroma.')).toBeTruthy();
  expect(screen.getByText('Hold an aroma to set its intensity.')).toBeTruthy();
});
