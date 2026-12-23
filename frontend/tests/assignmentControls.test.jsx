import React from 'react';
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { CheckboxCell, IconButton, InfusionRanges } from '../design-system';

afterEach(cleanup);

test('cell and compact removal have independent targets and respect disabled state', () => {
  const change = vi.fn();
  const remove = vi.fn();
  const row = (disabled) => (
    <>
      <CheckboxCell disabled={disabled} aria-label="Lemon 1" onChange={change} />
      <IconButton
        disabled={disabled}
        compact
        glyph="Trash2"
        aria-label="Remove Lemon"
        onClick={remove}
      />
    </>
  );
  const { rerender } = render(row(false));
  const clickCell = () => fireEvent.click(screen.getByRole('checkbox').closest('label'));
  clickCell();
  expect(screen.getByRole('checkbox').checked).toBe(true);
  expect(remove).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button'));
  rerender(row(true));
  clickCell();
  fireEvent.click(screen.getByRole('button'));
  expect(change).toHaveBeenCalledOnce();
  expect(remove).toHaveBeenCalledOnce();
});

test('occupied ranges keep their names and selection is controlled by the parent', () => {
  const change = vi.fn();
  const ranges = (start, occupied) => (
    <InfusionRanges
      start={start}
      onChange={change}
      label="Infusions"
      occupied={occupied}
      occupiedLabel="Has picks"
    />
  );
  const { rerender } = render(ranges(0, [true, false, false, true]));
  const occupiedButtons = () => screen.getAllByRole('button', { description: 'Has picks' });
  const first = screen.getByRole('button', { name: '1–5' });
  const last = screen.getByRole('button', { name: '16–20' });
  expect(occupiedButtons()).toEqual([first, last]);
  fireEvent.click(last);
  expect(change).toHaveBeenCalledWith(15);
  expect(screen.getByRole('button', { pressed: true })).toBe(first);
  rerender(ranges(15, [true, false, false, false]));
  expect(screen.getByRole('button', { pressed: true })).toBe(last);
  expect(occupiedButtons()).toEqual([first]);
});
