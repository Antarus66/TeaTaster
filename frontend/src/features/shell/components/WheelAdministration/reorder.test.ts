import { afterEach, expect, test, vi } from 'vitest';
import { saveOrder } from '@/features/shell/components/WheelAdministration/reorder';

const move = { section: 'premium', before: ['2', 'brush'], order: ['brush', '2'] } as const;
afterEach(() => vi.unstubAllGlobals());
test.each([
  [204, 'saved'],
  [409, 'conflict'],
  [400, 'rejected'],
  [403, 'rejected'],
  [200, 'unknown'],
  [302, 'unknown'],
  [500, 'unknown'],
] as const)('interpret HTTP %i', async (status, outcome) => {
  const form = document.createElement('form');
  form.innerHTML =
    '<input name="csrfmiddlewaretoken" value="token"><input name="action"><input name="choice">';
  const send = vi.fn().mockResolvedValue(new Response(null, { status }));
  vi.stubGlobal('fetch', send);
  expect(await saveOrder(form, move)).toBe(outcome);
  expect(send).toHaveBeenCalledExactlyOnceWith(
    location.pathname,
    expect.objectContaining({ method: 'POST', mode: 'same-origin', redirect: 'error' }),
  );
  expect([...send.mock.calls[0][1].body.entries()]).toEqual([
    ['csrfmiddlewaretoken', 'token'],
    ['action', 'reorder'],
    ['section', 'premium'],
    ['before', '2'],
    ['before', 'brush'],
    ['order', 'brush'],
    ['order', '2'],
  ]);
});
test('a redirect or loss of the response never confirms a save', async () => {
  const send = vi
    .fn()
    .mockRejectedValueOnce(new TypeError())
    .mockResolvedValueOnce({ redirected: true, status: 204, body: null });
  vi.stubGlobal('fetch', send);
  const form = document.createElement('form');
  expect(await saveOrder(form, move)).toBe('unknown');
  expect(await saveOrder(form, move)).toBe('unknown');
  expect(send).toHaveBeenCalledTimes(2);
});
test('a late response from a previous administrator cannot confirm the order', async () => {
  const controller = new AbortController();
  const send = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
  vi.stubGlobal('fetch', send);
  const result = saveOrder(document.createElement('form'), move, controller.signal);
  controller.abort();
  expect(send.mock.calls[0][1].signal).toBe(controller.signal);
  expect(await result).toBe('unknown');
});
