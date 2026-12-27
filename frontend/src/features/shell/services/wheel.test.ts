import { afterEach, expect, test, vi } from 'vitest';

import { offered } from '#verification/openapi/cases/controls.mjs';
import { navigate, resetDiscovery } from '@/shared/http';
import { publishedWheel } from '@/shared/models/wheel';
import { ContractError, observeContracts } from '@/shared/http/validation/dispatch';
import { readCurrentWheel, readCurrentWheelV2 } from '@/features/shell/services/wheel';

afterEach(() => {
  resetDiscovery();
  vi.unstubAllGlobals();
});

function envelope(data: unknown, path: string): Response {
  return Response.json(
    { data, ...offered({ path, method: 'GET' }, data) },
    { headers: { 'Content-Type': 'application/vnd.tea-taster+json' } },
  );
}

test.each([
  ['negotiated', readCurrentWheel],
  ['ordinary', readCurrentWheelV2],
] as const)(
  'shell %s checks the literal current wheel before publishing a translated tree',
  async (version, load) => {
    const lemon = {
      id: '14873436-b17a-43ca-9364-5920085801b7',
      kind: 'leaf',
      color: '',
      en: 'Lemon',
      ua: 'Лимон',
      cs: 'Citron',
    };
    const wheel = {
      id: 8,
      revision: 2,
      published: '2026-03-01T10:00:00Z',
      root: { color: 'white', children: [lemon] },
    };
    const path = '/api/v2/wheels/current/';
    const negotiated = version === 'negotiated';

    if (negotiated) {
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue(envelope({ user: null, csrf: 'test' }, '/api/v2/session/')),
      );
      await navigate('v2_session');
    }

    const respond = (data: unknown): Response =>
      negotiated ? envelope(data, path) : Response.json(data);
    const fetchWheel = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(respond(wheel))
      .mockResolvedValueOnce(respond({ ...wheel, root: null }))
      .mockResolvedValueOnce(
        respond({ ...wheel, root: { ...wheel.root, children: [lemon, lemon] } }),
      );
    vi.stubGlobal('fetch', fetchWheel);
    const observe = vi.fn();
    const stop = observeContracts(observe);
    try {
      expect(publishedWheel(await load())).toEqual(wheel);
      expect(fetchWheel).toHaveBeenCalledExactlyOnceWith(
        path,
        expect.objectContaining({ method: 'GET' }),
      );
      expect(observe).toHaveBeenCalledExactlyOnceWith({
        path,
        method: 'GET',
        status: 200,
        media: negotiated ? 'application/vnd.tea-taster+json' : 'application/json',
        outcome: 'valid',
      });
      await expect(load()).rejects.toBeInstanceOf(ContractError);
      // The generated schema checks structure. Node identity is a domain invariant.
      const duplicate = await load();
      expect(() => publishedWheel(duplicate)).toThrow('Invalid wheel');
    } finally {
      stop();
    }
  },
);
