import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { languages, localizedLabel } from '@/shared/i18n/format';
import { missingLanguages, validateWheel } from '@/shared/models/wheel';
import { useWheelLabels } from '@/features/tasting/hooks/useWheelLabels';
import { cachedWheel, translatedWheel } from '@/features/tasting/services/wheelLabels';
import { submission } from '@/features/tasting/models/draft';
import { teaCeremony } from '@stories/tasting/LiveFixture';

const full = { ...teaCeremony.wheel, id: 7 };
const old = JSON.parse(JSON.stringify(full, (key, v) => (key === 'cs' ? undefined : v)));
const draft = {
  ...teaCeremony,
  wheel: old,
  editedAt: 111,
  pending: submission({ ...teaCeremony, wheel: old }),
};
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
});

test('retry and reconnect never alter the draft or its locked request', async () => {
  const before = JSON.stringify(draft);
  localStorage.setItem('tea.drafts', before);
  vi.stubGlobal('navigator', { onLine: false });
  const read = vi
    .fn()
    .mockResolvedValueOnce({ ...full, id: 8 })
    .mockResolvedValue(full);
  const { result } = renderHook(() => useWheelLabels(draft, read));
  expect(result.current.unavailable).toBe(true);
  expect(read).not.toHaveBeenCalled();
  vi.stubGlobal('navigator', { onLine: true });
  await act(async () => window.dispatchEvent(new Event('online')));
  expect(result.current.wheel).toBe(old);
  await act(async () => result.current.retry());
  expect(result.current.wheel).toEqual(JSON.parse(JSON.stringify(full)));
  expect(read.mock.calls).toEqual([
    ['wheels/7/', undefined, 'GET', { version: 'v2' }],
    ['wheels/7/', undefined, 'GET', { version: 'v2' }],
  ]);
  expect(JSON.stringify(draft)).toBe(before);
  expect(localStorage.getItem('tea.drafts')).toBe(before);
  expect(submission(draft)).toEqual(draft.pending);
});
test('ignores a late response after switching owners and skips a complete wheel', async () => {
  const first = Promise.withResolvers();
  const read = vi.fn().mockReturnValueOnce(first.promise).mockRejectedValue(Error('offline'));
  const { result, rerender } = renderHook((item) => useWheelLabels(item, read), {
    initialProps: draft,
  });
  rerender({ ...draft, owner: 'other' });
  await waitFor(() => expect(result.current.unavailable).toBe(true));
  await act(async () => first.resolve(full));
  expect(result.current.wheel).toBe(old);
  rerender(teaCeremony);
  expect(result.current.wheel).toBe(teaCeremony.wheel);
  expect(read).toHaveBeenCalledTimes(2);
});
test('bounded public cache checks source, order, version and publication', () => {
  translatedWheel(old, full, true);
  expect(cachedWheel(old).root.children[0].cs).toBe('Bobuloviny');
  expect(JSON.stringify(localStorage)).not.toContain(draft.notes);
  const moved = structuredClone(old);
  moved.root.children.reverse();
  const renamed = structuredClone(old);
  renamed.root.children[0].ua = 'Changed';

  for (const invalid of [moved, renamed, { ...old, published: 'later' }, { ...old, revision: 1 }]) {
    expect(cachedWheel(invalid)).toBeUndefined();
    expect(() => translatedWheel(invalid, full, true)).toThrow();
  }

  for (const id of [8, 9, 10, 11]) translatedWheel({ ...old, id }, { ...full, id }, true);

  expect(cachedWheel(old)).toBeUndefined();
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw Error('blocked');
  });
  expect(translatedWheel(old, full, true).root.children[0].cs).toBe('Bobuloviny');
});

test('the same complete set of names survives recovery and offline reuse', () => {
  expect(missingLanguages(old)).toEqual(['cs']);
  const recovered = translatedWheel(old, full, true);

  for (const wheel of [full, recovered, cachedWheel(old)]) {
    expect(missingLanguages(wheel)).toEqual([]);

    for (const language of languages) {
      const first = wheel.root.children[0];
      expect(localizedLabel(first, language)).toBe(full.root.children[0][language]);
      const partial = structuredClone(wheel);
      delete partial.root.children[1][language];
      expect(() => validateWheel(partial)).toThrow();
    }
  }

  expect(missingLanguages(old)).toEqual(['cs']);
});
