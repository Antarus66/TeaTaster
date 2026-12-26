import React from 'react';
import { afterEach, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

import '@/shared/i18n';
import HistoryFilters from '@/features/history/components/HistoryFilters/HistoryFilters';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function setup() {
  const onApply = vi.fn();
  render(
    <HistoryFilters query={{ type: '4' }} types={[{ id: 4, name: 'Green' }]} onApply={onApply} />,
  );
  const toggle = screen.getByRole('button', { name: 'Filters' });
  fireEvent.click(toggle);

  return { toggle, onApply };
}

const change = (key, value) =>
  fireEvent.change(document.querySelector('[name="' + key + '"]'), { target: { value } });

test('seven fields, invalid bounds and one atomic commit', () => {
  const { toggle, onApply } = setup();
  expect([...screen.getByRole('form').querySelectorAll('[name]')].map((el) => el.name)).toEqual([
    'name',
    'producer',
    'type',
    'aroma',
    'start',
    'end',
    'rating',
  ]);
  change('name', ' Mist ');
  change('start', '2026-03-29');
  change('end', '2026-03-28');
  fireEvent.click(screen.getByText('Apply'));
  expect(screen.getByRole('alert').textContent).toMatch(/end date/i);
  expect(onApply).not.toHaveBeenCalled();
  change('end', '2026-03-29');
  fireEvent.click(screen.getByText('Apply'));
  expect(onApply.mock.calls).toEqual([
    [{ name: 'Mist', type: '4', start: '2026-03-29', end: '2026-03-29' }],
  ]);
  expect(document.activeElement).toBe(toggle);
});

test('sheet preserves pending edits across reflow, Escape cancels staged clear', () => {
  const media = new EventTarget();
  media.matches = true;
  vi.stubGlobal('matchMedia', () => media);
  const { toggle, onApply } = setup();
  expect(screen.getByRole('dialog')).toBeTruthy();
  change('name', 'Spring');
  act(() => {
    media.matches = false;
    media.dispatchEvent(new Event('change'));
  });
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(screen.getByDisplayValue('Spring')).toBeTruthy();
  fireEvent.click(screen.getByText('Clear'));
  fireEvent.keyDown(screen.getByRole('form'), { key: 'Escape' });
  expect(onApply).not.toHaveBeenCalled();
  expect(document.activeElement).toBe(toggle);
  fireEvent.click(toggle);
  expect(screen.getByDisplayValue('Green')).toBeTruthy();
});
