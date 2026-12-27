import { act, renderHook } from '@testing-library/react';
import { expect, test } from 'vitest';
import { useAppearanceChoice } from '@/design-system/profile/styles/appearance';
import { artwork, included, premium, permitted } from '@/design-system/profile/styles/catalog';

test('five linked styles with one shared ink wheel and plan', () => {
  expect([...included, ...premium]).toEqual(['classic', 'lotus', 'brush', 'ripple', 'folds']);
  expect(artwork.brush).toBe(artwork.ripple);

  for (const key of [...included, ...premium]) {
    expect(permitted(key, true)).toBe(true);
    expect(permitted(key, false)).toBe(key === 'classic' || key === 'lotus');
  }
});
test('revocation and owner changes discard premium choices, even after switching back', () => {
  const { result, rerender } = renderHook(
    ({ owner, access }) => useAppearanceChoice(owner, access),
    { initialProps: { owner: 'first', access: true } },
  );
  act(() => result.current.change('folds'));
  expect(result.current.style).toBe('folds');
  rerender({ owner: 'second', access: true });
  expect(result.current.style).toBe('classic');
  act(() => result.current.change('ripple'));
  rerender({ owner: 'second', access: false });
  act(() => result.current.change('brush'));
  rerender({ owner: 'second', access: true });
  expect(result.current.style).toBe('classic');
  act(() => result.current.change('lotus'));
  act(() => result.current.recover());
  expect(result.current.failed).toBe(true);
  expect(result.current.style).toBe('classic');
});
