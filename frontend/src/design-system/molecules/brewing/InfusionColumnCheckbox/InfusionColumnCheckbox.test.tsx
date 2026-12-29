import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { InfusionColumnCheckbox } from '@/design-system';

afterEach(cleanup);

test('the number and checkbox request one update using the supplied column state', () => {
  const onChange = vi.fn();
  const props = { number: 20, label: 'Infusion 20 · Select all', onChange };
  const { rerender } = render(<InfusionColumnCheckbox {...props} state="none" />);
  const input = screen.getByRole<HTMLInputElement>('checkbox', { name: props.label });
  const number = screen.getByText('20');
  expect(input.checked).toBe(false);
  expect(input.indeterminate).toBe(false);
  fireEvent.click(number);
  expect(onChange.mock.calls).toEqual([[20, true]]);

  rerender(<InfusionColumnCheckbox {...props} state="mixed" />);
  expect(input.indeterminate).toBe(true);
  fireEvent.click(input);
  expect(onChange.mock.calls).toEqual([
    [20, true],
    [20, true],
  ]);

  rerender(<InfusionColumnCheckbox {...props} state="all" label="Infusion 20 · Clear" />);
  expect(screen.getByRole('checkbox', { name: 'Infusion 20 · Clear' })).toBe(input);
  expect(input.checked).toBe(true);
  expect(input.indeterminate).toBe(false);
  fireEvent.click(number);
  expect(onChange.mock.calls).toEqual([
    [20, true],
    [20, true],
    [20, false],
  ]);
});

test('Enter activates once and ignores repeats while keeping focus', () => {
  const change = vi.fn();
  render(<InfusionColumnCheckbox number={1} label="Пролив 1" state="mixed" onChange={change} />);
  const input = screen.getByRole('checkbox');
  input.focus();
  fireEvent.keyDown(input, { key: 'Enter' });
  fireEvent.keyDown(input, { key: 'Enter', repeat: true });
  expect(change.mock.calls).toEqual([[1, true]]);
  expect(document.activeElement).toBe(input);
});
