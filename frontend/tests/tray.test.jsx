import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { expect, vi, test } from 'vitest';
import '../i18n/i18n';
import { SelectionTray } from '../components/degustation/aroma-list/AromaList';
test('inspect inactive picks without activating or clearing the current prompt', () => {
  const rows = [
    {
      number: 1,
      current: false,
      items: [{ id: 'a', label: () => 'Lemon', getColor: () => 'white' }],
    },
    { number: 3, current: true, temporary: true, items: [] },
  ];
  const remove = vi.fn(),
    onToggle = vi.fn();
  const props = { rows, onToggle, remove };
  const { rerender } = render(<SelectionTray {...props} expanded={new Set()} />);
  expect(screen.getByText('Infusion 3 · current')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Infusion 1' }));
  expect(onToggle).toHaveBeenCalledWith(1);
  rerender(<SelectionTray {...props} expanded={new Set([1])} />);
  fireEvent.click(screen.getByRole('button', { name: /Remove Lemon/ }));
  expect(remove).toHaveBeenCalledWith('a', 1);
  expect(screen.getByText(/Tap a flavor/)).toBeTruthy();
});
