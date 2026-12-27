import { afterEach, expect, test, vi } from 'vitest';

import { api, navigate, resetDiscovery } from '@/shared/http';
import { observeContracts } from '@/shared/http/validation/dispatch';
import { publishedWheel } from '@/shared/models/wheel';
import { href, media, session } from '@/features/tasting/fixtures/navigation';
import { submission } from '@/features/tasting/models/draft';
import {
  readCurrentWheel,
  readCurrentWheelV2,
  readPinnedWheel,
  readPinnedWheelV2,
} from '@/features/tasting/services/api';
import { key, load } from '@/features/tasting/services/drafts';
import { translatedWheel } from '@/features/tasting/services/wheelLabels';

afterEach(() => {
  resetDiscovery();
  vi.unstubAllGlobals();
  localStorage.removeItem(key);
});

test.each([
  ['negotiated', readCurrentWheel, readPinnedWheel],
  ['v2', readCurrentWheelV2, readPinnedWheelV2],
] as const)(
  'tasting %s recovers historical labels from the pinned publication only',
  async (version, current, pinned) => {
    const leaf = {
      id: '26a5f8ee-54e6-40ff-805f-cc4cecb420ea',
      kind: 'leaf',
      color: '',
      en: 'Honey',
      ua: 'Мед',
    };
    const original = publishedWheel({
      id: 7,
      revision: 2,
      published: '2026-02-01T10:00:00Z',
      root: { color: 'white', children: [leaf] },
    });
    const before = structuredClone(original);
    const translated = {
      ...original,
      root: { ...original.root, children: [{ ...leaf, cs: 'Med' }] },
    };
    const latest = { ...translated, id: 8 };
    const transport = vi.fn<typeof fetch>();
    vi.stubGlobal('fetch', transport);

    if (version === 'negotiated') {
      transport.mockResolvedValueOnce(session());
      await navigate('v2_session');
      transport.mockClear();
    }

    function wheel(data: typeof latest) {
      if (version === 'v2') return Response.json(data);

      return Response.json(
        { data, _links: { self: href('wheels/' + data.id + '/') }, _actions: {} },
        { headers: { 'Content-Type': media } },
      );
    }

    transport.mockResolvedValueOnce(wheel(latest)).mockResolvedValueOnce(wheel(translated));
    const observe = vi.fn();
    const stop = observeContracts(observe);
    const path = '/api/v2/wheels/';
    try {
      const active = publishedWheel(await current());
      expect(active).toEqual(latest);
      expect(() => translatedWheel(original, active, false)).toThrow('Wrong publication');
      const recovered = publishedWheel(await pinned(api, original.id));
      expect(translatedWheel(original, recovered, false)).toEqual(translated);
      expect(original).toEqual(before);
      expect(transport.mock.calls.map(([url, opts]) => [url, opts?.method])).toEqual([
        [path + 'current/', 'GET'],
        [path + '7/', 'GET'],
      ]);
      expect(observe.mock.calls.map(([event]) => event)).toMatchObject([
        { path: path + 'current/', method: 'GET', status: 200, outcome: 'valid' },
        { path: path + '{id}/', method: 'GET', status: 200, outcome: 'valid' },
      ]);
    } finally {
      stop();
    }
  },
);

test('a missing v2 wheel never substitutes the current publication', async () => {
  const missing = {
    type: 'urn:tea-taster:problem:not-found',
    title: 'Not Found',
    status: 404,
    detail: 'The requested resource is unavailable.',
  };
  const transport = vi.fn<typeof fetch>().mockResolvedValue(
    Response.json(missing, {
      status: 404,
      headers: { 'content-type': 'application/problem+json' },
    }),
  );
  vi.stubGlobal('fetch', transport);

  for (const id of [-1, 0, 1.5, Number.NaN, Number.MAX_SAFE_INTEGER + 1]) {
    await expect(readPinnedWheelV2(api, id)).rejects.toThrow('Invalid wheel ID');
  }

  expect(transport).not.toHaveBeenCalled();
  await expect(readPinnedWheelV2(api, 31)).rejects.toMatchObject({ status: 404, problem: missing });
  expect(transport).toHaveBeenCalledExactlyOnceWith(
    '/api/v2/wheels/31/',
    expect.objectContaining({ method: 'GET' }),
  );
});

test('schema 4 replay preserves a locked request across expiry and drops hidden input', () => {
  const started = '2026-02-01T10:00:00Z';
  const pending = {
    notes: '',
    rating: null,
    draft_id: 'stored-id',
    started_at: started,
    wheel: 7,
    tracking: false,
    tea: 3,
    groups: [{ temperature: null, volume: null, weight: null, seconds: 12, picks: ['fruit'] }],
  };

  const draft = {
    owner: 'member',
    id: pending.draft_id,
    editedAt: 1,
    revision: 6,
    started,
    tea: 3,
    tracking: false,
    current: 2,
    picks: { fruit: [2] },
    intensities: { 2: { fruit: 5 } },
    brewing: { 0: { seconds: '12' }, 2: { weight: 8 } },
    wheel: {
      id: 7,
      revision: 2,
      root: { children: [{ id: 'fruit', en: 'Fruit', ua: 'Фрукт', kind: 'leaf' }] },
    },
    pending,
  };
  const original = JSON.stringify({ schema: 4, slots: { member: [draft] } });
  localStorage.setItem('tea.drafts', original);
  const restored = load(true).slots.member[0];
  expect(submission(restored)).toStrictEqual(pending);
  expect(restored.pending).toStrictEqual(pending);
  expect(localStorage.getItem(key)).toBe(original);
});
