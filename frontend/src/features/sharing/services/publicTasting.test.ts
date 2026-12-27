import { afterEach, expect, test, vi } from 'vitest';

import { publicDisplay } from '@/features/sharing/models/publicDisplay';
import { readPublicTasting } from '@/features/sharing/services/publicTasting';
import type { PublicResponse } from '@/features/sharing/types/resources';
import { adapt } from '@/shared/models/tasting';
import { ContractError } from '@/shared/http/validation/dispatch';

const leaf = 'ae29d35d-34d4-40a5-98cd-81914da5eea1';
const response: PublicResponse = {
  started_at: '2026-01-03T02:00:00Z',
  tracking: false,
  tea: { name: 'Spring', type_name: 'Green' },
  wheel: {
    revision: 2,
    root: {
      color: 'white',
      children: [{ kind: 'leaf', id: leaf, en: 'Rose', ua: 'Троянда', color: '' }],
    },
  },
  groups: [{ picks: [leaf] }],
};

afterEach(() => {
  document.cookie = 'csrftoken=; max-age=0';
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

test.each(['', 'csrftoken=private'])(
  'negotiated public visits are terminal with cookie %s',
  async (cookie) => {
    document.cookie = cookie || 'csrftoken=; max-age=0';
    const media = 'application/vnd.tea-taster+json';
    const headers = { 'Content-Type': media };
    const envelope = { data: response, _links: {}, _actions: {} };
    const request = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json(envelope, { headers }))
      .mockResolvedValueOnce(
        Response.json({ ...envelope, _links: { self: { href: '/' } } }, { headers }),
      )
      .mockResolvedValueOnce(
        Response.json({ ...envelope, data: { ...response, id: 8 } }, { headers }),
      );
    vi.stubGlobal('fetch', request);
    expect(await readPublicTasting('one-part')).toEqual(response);
    expect(request).toHaveBeenCalledExactlyOnceWith(
      '/api/v2/public/tastings/one-part/',
      expect.objectContaining({ method: 'GET', credentials: 'omit', headers: { Accept: media } }),
    );
    vi.stubEnv('NEXT_PUBLIC_API_VALIDATION', 'off');
    vi.resetModules();
    const isolated = await import('@/features/sharing/services/publicTasting');
    await expect(isolated.readPublicTasting('one-part')).rejects.toThrow(
      'Unexpected public controls',
    );
    await expect(isolated.readPublicTasting('one-part')).rejects.toThrow('Unexpected private data');
    await expect(isolated.readPublicTasting('bad/token')).rejects.toThrow('Invalid public token');
    expect(request).toHaveBeenCalledTimes(3);
  },
);

test('public reads require a token of one safe segment and never project unexpected private fields', async () => {
  const unexpected = {
    ...response,
    id: 8,
    owner: 'synthetic',
    saved_at: response.started_at,
    tea: { ...response.tea, id: 9, type: 2, archived_at: null },
    wheel: { ...response.wheel, id: 5, published: response.started_at },
    groups: [{ ...response.groups[0], id: 3 }],
  };
  const options = { headers: { 'Content-Type': 'application/vnd.tea-taster+json' } };
  const envelope = { data: response, _links: {}, _actions: {} };
  const request = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json(envelope, options))
    .mockResolvedValueOnce(Response.json({ ...envelope, data: unexpected }, options));
  vi.stubGlobal('fetch', request);
  await expect(readPublicTasting('one/part?#')).rejects.toThrow('Invalid public token');
  expect(request).not.toHaveBeenCalled();
  const display = publicDisplay(await readPublicTasting('one-part'));
  expect(request).toHaveBeenCalledWith(
    '/api/v2/public/tastings/one-part/',
    expect.objectContaining({ method: 'GET', credentials: 'omit' }),
  );
  expect(display).toEqual({
    ...response,
    rating: null,
    tea: { ...response.tea, producer: '', year: null },
  });
  expect(display).not.toHaveProperty('notes');
  await expect(readPublicTasting('one-part')).rejects.toBeInstanceOf(ContractError);
  // The projection must strip these independently in warn and off modes.
  expect(publicDisplay(unexpected)).toEqual(display);
  expect(adapt(display.wheel)?.leaves()[0].id).toBe(leaf);
  expect(adapt({ ...display.wheel, root: null })).toBeNull();
});

test('null and absent public notes stay hidden while consented text is preserved', () => {
  expect(publicDisplay({ ...response, notes: null })).not.toHaveProperty('notes');
  expect(publicDisplay({ ...response, notes: 'Shared', rating: 5 })).toMatchObject({
    notes: 'Shared',
    rating: 5,
  });
});
