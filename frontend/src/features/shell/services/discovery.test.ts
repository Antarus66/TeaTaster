import { expect, test, vi } from 'vitest';
import { readSession } from '@/features/account/services/session';
import { resetDiscovery } from '@/shared/http';

test('negotiated discovery supplies the wheel without legacy requests', async () => {
  const request = vi.fn<typeof fetch>();
  vi.stubGlobal('fetch', request);
  const guest = { user: null, csrf: 'test' };
  document.documentElement.dataset.teaApi = 'v2';
  const { readCurrentWheel } = await import('@/features/shell/services/wheel');
  const vendor = 'application/vnd.tea-taster+json';
  const link = (href: string) => ({ href: '/api/v2/' + href });
  const links = { 'current-wheel': link('wheels/current/'), wheel: link('wheels/{id}/') };
  const result = (data: unknown, _links: object, _actions: object = {}) =>
    Response.json({ data, _links, _actions }, { headers: { 'Content-Type': vendor } });
  const wheel = {
    id: 1,
    revision: 1,
    published: '2026-03-01T10:00:00Z',
    root: { color: 'white', children: [] },
  };
  request
    .mockResolvedValueOnce(result(guest, links))
    .mockResolvedValueOnce(result(wheel, { self: link('wheels/1/') }));
  try {
    const boot = readSession();
    await expect(Promise.all([boot, readCurrentWheel()])).resolves.toEqual([guest, wheel]);
    expect(request.mock.calls.map(([url]) => url)).toEqual([
      '/api/v2/session/',
      '/api/v2/wheels/current/',
    ]);
  } finally {
    resetDiscovery();
    vi.unstubAllGlobals();
    delete document.documentElement.dataset.teaApi;
  }
});
