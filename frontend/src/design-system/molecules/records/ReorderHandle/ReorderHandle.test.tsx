import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  ReorderHandle,
  insertAt,
} from '@/design-system/molecules/records/ReorderHandle/ReorderHandle';

const ids = ['a', 'b', 'c'];
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
test('insert at the target index, skip unchanged or unrelated rows', () => {
  expect(insertAt(ids, 'c', 'a')).toEqual(['c', 'a', 'b']);
  expect(insertAt(ids, 'a', 'c')).toEqual(['b', 'c', 'a']);
  expect(insertAt(ids, 'b', 'b')).toBe(ids);
  expect(insertAt(ids, 'x', 'a')).toBe(ids);
  expect(insertAt(ids, 'a', 'x')).toBe(ids);
});
function handle(selected?: string) {
  const onSelect = vi.fn();
  const onMove = vi.fn();
  render(
    <ol>
      <li data-id="a">
        <ReorderHandle {...{ ids, selected, onSelect, onMove }} id="a" label="Move A" hint="Move" />
      </li>
      <li data-id="c">C</li>
    </ol>,
  );
  return { button: screen.getByRole('button'), onSelect, onMove };
}
test('tap, escape, keyboard bounds and a single step', () => {
  const { button, onSelect, onMove } = handle();
  fireEvent.click(button);
  expect(onSelect).toHaveBeenCalledWith('a');
  fireEvent.keyDown(button, { key: 'Escape' });
  expect(onSelect).toHaveBeenLastCalledWith();
  fireEvent.keyDown(button, { key: 'ArrowUp' });
  expect(onMove).not.toHaveBeenCalled();
  fireEvent.keyDown(button, { key: 'ArrowDown' });
  expect(onMove).toHaveBeenCalledWith('a', ['b', 'a', 'c']);
});
test.each(['c', 'a', 'foreign'])('tap with %s selected', (selected) => {
  const { button, onMove, onSelect } = handle(selected);
  fireEvent.click(button);
  expect(onSelect).toHaveBeenCalledWith();
  expect(onMove).toHaveBeenCalledTimes(selected === 'c' ? 1 : 0);
});
test.each(['pointerCancel', 'lostPointerCapture', 'escape', 'blur', 'drop'])(
  'clean up capture on %s',
  (end) => {
    const { button, onMove } = handle();
    const target = screen.getByText('C');
    Object.assign(button, {
      setPointerCapture: vi.fn(),
      hasPointerCapture: () => true,
      releasePointerCapture: vi.fn(),
    });
    const old = document.elementFromPoint;
    document.elementFromPoint = () => target;
    const pointer = { pointerId: 1, isPrimary: true, clientY: 20 };
    fireEvent.pointerDown(button, { ...pointer, clientY: 0 });
    fireEvent.pointerMove(button, pointer);
    expect(target.dataset.insert).toBe('after');

    if (end === 'blur') fireEvent.blur(window);

    if (end === 'escape') fireEvent.keyDown(button, { key: 'Escape' });

    if (end === 'pointerCancel') fireEvent.pointerCancel(button, pointer);

    if (end === 'lostPointerCapture') fireEvent.lostPointerCapture(button, pointer);

    fireEvent.pointerUp(button, pointer);
    fireEvent.click(button, { detail: 1 });
    expect(button.releasePointerCapture).toHaveBeenCalledTimes(1);
    expect(target.dataset.insert).toBeUndefined();
    expect(onMove).toHaveBeenCalledTimes(end === 'drop' ? 1 : 0);
    document.elementFromPoint = old;
  },
);
