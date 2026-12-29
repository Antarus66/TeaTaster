import { beforeEach, expect, test, vi } from 'vitest';

import { followTimeline } from '@/features/history/services/controls';
import { loadMonth } from '@/features/history/services/month';
import { groupActivity } from '@/features/history/models/activity';

vi.mock('@/features/history/services/controls', () => ({ followTimeline: vi.fn() }));
const read = vi.mocked(followTimeline);
const current = () => true;
const load = () => loadMonth('2026-03', { name: 'Spring' }, 'UTC', current);
beforeEach(() => {
  read.mockReset();
});

function page(index: number, size: number, total: number, next?: number) {
  const results = Array.from({ length: size }, (_, i) => {
    const id = index * 20 + i + 1;
    return {
      id,
      started_at: '2026-03-0' + (9 - Math.floor((id - 1) / 5)) + 'T08:30:00Z',
      tracking: true,
      tea: { id: 4, name: 'Spring', type: 2, type_name: 'Green', archived_at: null },
      choices: [],
      profile: { publication_id: 1, groups: [{ number: 1, picks: [] }] },
    };
  });
  const link = (n: number) => ({ href: '/api/v2/tastings/?page=' + (n + 1) });
  return {
    data: {
      results,
      aromas: [],
      total,
      profile_faces: results.length ? [{ publication_id: 1, revision: 1, drawing: null }] : [],
    },
    _items: {},
    _actions: {},
    _links: { self: link(index), ...(next === undefined ? {} : { next: link(next) }) },
  };
}

test('loads three offered pages once for 41 sessions on nine days', async () => {
  const first = page(0, 20, 41, 1);
  const second = page(1, 20, 41, 2);
  read
    .mockResolvedValueOnce(first)
    .mockResolvedValueOnce(second)
    .mockResolvedValueOnce(page(2, 1, 41));
  const entries = await load();
  expect(entries).toHaveLength(41);
  expect(groupActivity(entries, 'UTC').size).toBe(9);
  expect(read).toHaveBeenCalledTimes(3);
  expect(read.mock.calls[0][0]).toMatchObject({
    name: 'Spring',
    start: '2026-03-01',
    end: '2026-03-31',
    zone: 'UTC',
    page: 1,
  });
  expect(read.mock.calls[1][1]).toEqual({ from: first, relation: 'next' });
  expect(read.mock.calls[2][1]).toEqual({ from: second, relation: 'next' });
});

test('does not request a disjoint month or follow a superseded request', async () => {
  await expect(loadMonth('2026-03', { end: '2026-02-01' }, 'UTC', current)).resolves.toEqual([]);
  expect(read).not.toHaveBeenCalled();
  read.mockResolvedValueOnce(page(0, 20, 21, 1));
  await expect(
    loadMonth('2026-03', {}, 'UTC', () => read.mock.calls.length === 0),
  ).rejects.toThrow();
  expect(read).toHaveBeenCalledTimes(1);
});

test.each([page(0, 1, 21), page(1, 1, 22), page(1, 0, 21, 2), page(1, 0, 21), page(1, 1, 21, 1)])(
  'rejects inconsistent pagination %#',
  async (last) => {
    read.mockResolvedValueOnce(page(0, 20, 21, 1)).mockResolvedValueOnce(last);
    await expect(load()).rejects.toThrow();
  },
);

test.each(['invalid', '2026-04-01T00:00Z'])('rejects a mismatched instant %s', async (value) => {
  const first = page(0, 1, 1);
  first.data.results[0].started_at = value;
  read.mockResolvedValueOnce(first);
  await expect(load()).rejects.toThrow();
});

test('fails a partial read and retries from the start', async () => {
  read
    .mockResolvedValueOnce(page(0, 20, 21, 1))
    .mockRejectedValueOnce(Error('failed'))
    .mockResolvedValueOnce(page(0, 0, 0));
  await expect(load()).rejects.toThrow();
  await expect(load()).resolves.toEqual([]);
  expect(read.mock.calls[2][1]).toBeUndefined();
});
