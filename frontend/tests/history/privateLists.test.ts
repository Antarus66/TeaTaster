import { expect, test, vi } from 'vitest';

import { purgeConfirmed } from '@/features/history/services/purgeConfirmed';
import { readList } from '@/shared/http';

const active = () => true;
const first = { results: [{ id: 1 }], next: 'a:b' };
const last = { results: [{ id: 2 }], next: null };

test('reads all pages in order and preserves the archive filter', async () => {
  const request = vi.fn().mockResolvedValueOnce(first).mockResolvedValueOnce(last);
  expect(await readList(request, 'teas/?archived=true')).toEqual([{ id: 1 }, { id: 2 }]);
  expect(request.mock.calls[1][0]).toBe('teas/?archived=true&cursor=a%3Ab');
  expect(await readList(async () => ({ results: [], next: null }), 'trash/')).toEqual([]);
});

test('rejects invalid envelopes, repeated cursors, duplicate IDs and page failures', async () => {
  for (const bad of [
    null,
    [],
    {},
    { results: [] },
    { results: [], next: 'x' },
    { ...last, next: first.next },
    { ...last, results: [{ id: 1 }] },
    { ...last, results: [null] },
    { ...last, results: Array(101).fill({ id: 3 }) },
  ]) {
    const request = vi.fn().mockResolvedValueOnce(first).mockResolvedValueOnce(bad);
    await expect(readList(request, 'teas/')).rejects.toThrow();
    expect(request).toHaveBeenCalledTimes(2);
  }

  const failed = vi.fn().mockResolvedValueOnce(first).mockRejectedValueOnce(Error('429'));
  await expect(readList(failed, 'trash/')).rejects.toThrow('429');
});

test('an obsolete owner or filter cannot publish results or trigger another page', async () => {
  const request = vi.fn().mockResolvedValue(first);
  await expect(readList(request, 'teas/', () => false)).rejects.toThrow('Obsolete');
  expect(request).toHaveBeenCalledTimes(1);
});

const ids = Array.from({ length: 201 }, (_, i) => i + 1);
const entries = ids.map((id) => ({
  id,
  entry_version: '64ccf004-cce4-4502-8970-' + String(id).padStart(12, '0'),
}));

test('no batch starts until every entry has a safe unique id and a valid reviewed version', async () => {
  const send = vi.fn();

  for (const invalid of [
    { ...entries[0], id: Number.MAX_SAFE_INTEGER + 1 },
    { ...entries[0], id: -1 },
    { ...entries[0], id: 1.2 },
    { ...entries[0], entry_version: '' },
    { ...entries[0], entry_version: 'not-a-uuid' },
    entries[1],
  ]) {
    await expect(purgeConfirmed(send, [...entries.slice(1), invalid], active)).rejects.toThrow();
  }

  expect(send).not.toHaveBeenCalled();
});

test('purges only the confirmed snapshot in sequential batches', async () => {
  const pending = structuredClone(entries);
  const send = vi.fn().mockResolvedValue(undefined);
  const done = purgeConfirmed(send, pending, active);
  pending[199].entry_version = entries[0].entry_version;
  pending[200].id = 999;
  pending.push(entries[0]);
  expect(send).toHaveBeenCalledTimes(1);
  await done;
  expect(send.mock.calls.map(([, body]) => body.ids.length)).toEqual([100, 100, 1]);
  expect(send.mock.calls.flatMap(([, body]) => body.ids)).toEqual(ids);

  for (const [, body] of send.mock.calls) {
    expect(Object.keys(body.entry_versions)).toEqual(body.ids.map(String));

    for (const id of body.ids) expect(body.entry_versions[id]).toBe(entries[id - 1].entry_version);
  }
});

test('stops on ambiguous failure, cancellation or account change', async () => {
  const send = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(Error('lost'));
  await expect(purgeConfirmed(send, entries, active)).rejects.toThrow('lost');
  expect(send).toHaveBeenCalledTimes(2);
  const stopped = vi.fn();
  await purgeConfirmed(stopped, [], active);
  await purgeConfirmed(stopped, entries, () => false);
  expect(stopped).not.toHaveBeenCalled();
  let current = true;
  const switchOwner = vi.fn(async () => {
    current = false;
  });
  await purgeConfirmed(switchOwner, entries, () => current);
  expect(switchOwner).toHaveBeenCalledOnce();
});
