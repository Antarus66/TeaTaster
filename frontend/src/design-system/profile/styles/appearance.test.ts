import { act, renderHook } from '@testing-library/react';
import { expect, test } from 'vitest';
import { useEditionAppearance, useLiveStyle } from '@/design-system/profile/styles/appearance';
import {
  artwork,
  included,
  premium,
  isPublishedWheel,
} from '@/design-system/profile/styles/catalog';

function edition(style: string, artwork_version = 1) {
  return {
    id: 4,
    key: style === 'cloudy-mountains' || style === 'citrus' ? style : 'recorded',
    name: 'Tea',
    style,
    artwork_version,
  };
}

test('published free artwork applies across live and review, missing metadata uses Classic', () => {
  for (const style of included) {
    const wheel = edition(style);
    expect(isPublishedWheel(wheel)).toBe(true);

    for (const mode of ['live', 'review'] as const) {
      const { result } = renderHook(() => useEditionAppearance(wheel, mode));
      expect(result.current).toMatchObject({ style, failed: false });
    }
  }

  const { result } = renderHook(() => useEditionAppearance(undefined, 'review'));
  expect(result.current).toMatchObject({ style: 'classic', failed: false });
});

test('the second premium wheel has independent flat artwork', () => {
  expect(premium).toEqual(['brush', 'ripple', 'folds']);
  expect(artwork).toMatchObject({ brush: 'ink', ripple: 'ripple', folds: 'mountain' });
});

test.each(premium)('a pinned %s remains visible only on review', (style) => {
  const wheel = edition(style);
  expect(isPublishedWheel(wheel)).toBe(false);
  const { result, rerender } = renderHook(
    ({ review }) => useEditionAppearance(wheel, review ? 'review' : 'live'),
    { initialProps: { review: true } },
  );
  expect(result.current.style).toBe(style);
  rerender({ review: false });
  expect(result.current.style).toBe('classic');
  rerender({ review: true });
  expect(result.current.style).toBe(style);
});

test('unsupported and failed drawings fall back without changing the saved edition', () => {
  const wheel = edition('lotus');
  const { result, rerender } = renderHook((current) => useEditionAppearance(current, 'review'), {
    initialProps: wheel,
  });
  act(() => result.current.recover());
  expect(result.current).toMatchObject({ failed: true, style: 'classic' });
  expect(wheel.style).toBe('lotus');
  rerender(edition('minimalist'));
  expect(result.current.style).toBe('minimalist');
  rerender(edition('lotus', 2));
  expect(result.current).toMatchObject({ failed: true, style: 'classic' });
  rerender(edition('unknown'));
  expect(result.current).toMatchObject({ failed: true, style: 'classic' });
});

test('only the paired Minimalist edition or public revision 3 enables Flowing hues', () => {
  const minimal = { ...edition('minimalist', 2), key: 'minimal' };
  expect(isPublishedWheel(minimal)).toBe(true);
  expect(isPublishedWheel(edition('minimalist', 2))).toBe(false);
  expect(isPublishedWheel({ ...minimal, style: 'brush' })).toBe(false);
  const live = renderHook(() => useEditionAppearance(minimal, 'live', 3));
  const shared = renderHook(() => useEditionAppearance(undefined, 'review', 3));
  const original = renderHook(() => useEditionAppearance(edition('minimalist'), 'review', 1));
  const mismatch = renderHook(() => useEditionAppearance(minimal, 'review', 2));
  const expected = { style: 'minimalist', face: 'flowing', failed: false };
  expect(live.result.current).toMatchObject(expected);
  expect(shared.result.current).toMatchObject(expected);
  expect(original.result.current).toMatchObject({ style: 'minimalist', face: undefined });
  expect(mismatch.result.current).toMatchObject({ failed: true, face: undefined });
});

test('Cloudy Mountains resolves a public revision independently of the identical glazed tree', () => {
  const mountain = edition('cloudy-mountains');
  const expected = { style: 'cloudy-mountains', face: 'cloudy-mountains', failed: false };
  expect(isPublishedWheel({ ...mountain, key: 'other' })).toBe(false);
  expect(isPublishedWheel({ ...mountain, style: 'classic' })).toBe(false);
  expect(renderHook(() => useEditionAppearance(mountain, 'live', 4)).result.current).toMatchObject(
    expected,
  );
  expect(
    renderHook(() => useEditionAppearance(undefined, 'review', 4)).result.current,
  ).toMatchObject(expected);
  expect(renderHook(() => useEditionAppearance(mountain, 'review', 3)).result.current.failed).toBe(
    true,
  );
});

test('live styles reset on grant loss, catalog removal, and account or draft changes', () => {
  const initialProps = { scope: '1:draft', granted: true, enabled: [...premium] };
  const { result, rerender } = renderHook(
    ({ scope, granted, enabled }) => useLiveStyle(scope, granted, enabled),
    { initialProps },
  );

  for (const change of [
    { granted: false },
    { enabled: [] },
    { scope: '2:draft' },
    { scope: '1:other' },
  ]) {
    act(() => result.current?.choose('brush'));
    expect(result.current?.current).toBe('brush');
    rerender({ ...initialProps, ...change });
    expect(result.current?.current).toBeUndefined();
    rerender(initialProps);
    expect(result.current?.current).toBeUndefined();
  }

  rerender({ ...initialProps, granted: false });
  expect(result.current).toBeUndefined();
});

test('Citrus is an exact free pairing and anonymous revision 5 resolves independently', () => {
  const valid = edition('citrus');
  const mismatches = [
    { ...valid, style: 'classic' },
    { ...valid, key: 'room' },
    edition('citrus', 2),
  ];

  for (const invalid of mismatches) {
    expect(isPublishedWheel(invalid)).toBe(false);
    expect(renderHook(() => useEditionAppearance(invalid, 'review', 5)).result.current.failed).toBe(
      true,
    );
  }

  expect(renderHook(() => useEditionAppearance(valid, 'live', 2)).result.current.failed).toBe(true);
  expect(renderHook(() => useEditionAppearance(undefined, 'review', 5)).result.current.style).toBe(
    'citrus',
  );
});
