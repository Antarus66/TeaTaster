import { afterEach, expect, test, vi } from 'vitest';

import { api, Failure, sendRequest } from '@/shared/http/client';

afterEach(() => {
  vi.unstubAllGlobals();
  document.cookie = 'csrftoken=; max-age=0';
});

test('CSRF, share revision, request body and response data survive the transport', async () => {
  document.cookie = 'csrftoken=sample';
  const fetch = vi.fn().mockResolvedValue(Response.json({ revision: 'b' }));
  vi.stubGlobal('fetch', fetch);
  expect(await api('example/', { include_notes: true }, 'PATCH', 'a')).toEqual({ revision: 'b' });
  expect(fetch).toHaveBeenCalledWith('/api/v1/example/', {
    method: 'PATCH',
    cache: 'no-store',
    body: '{"include_notes":true}',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': 'sample',
      'X-Share-Revision': 'a',
    },
  });
});

test('204 has no data and errors preserve status and detail', async () => {
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(Response.json({ detail: 'stale' }, { status: 409 }))
      .mockResolvedValueOnce(new Response('oops', { status: 503, statusText: 'Later' })),
  );
  await expect(sendRequest('logout/', {})).resolves.toBeUndefined();
  await expect(api('data/')).rejects.toBeInstanceOf(Failure);
  await expect(api('data/')).rejects.toMatchObject({ status: 409, message: 'stale' });
  await expect(api('data/')).rejects.toMatchObject({ status: 503, message: 'Later' });
});
