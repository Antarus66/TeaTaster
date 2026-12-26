import { afterEach, expect, test, vi } from 'vitest';

import { publishedWheel } from '@/shared/models/wheel';
import { ContractError, observeContracts } from '@/shared/http/validation/dispatch';
import { readCurrentWheel, readCurrentWheelV2 } from '@/features/shell/services/wheel';

afterEach(() => vi.unstubAllGlobals());

test.each([
  ['v1', readCurrentWheel],
  ['v2', readCurrentWheelV2],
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
    const fetchWheel = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json(wheel))
      .mockResolvedValueOnce(Response.json({ ...wheel, root: null }))
      .mockResolvedValueOnce(
        Response.json({ ...wheel, root: { ...wheel.root, children: [lemon, lemon] } }),
      );
    vi.stubGlobal('fetch', fetchWheel);
    const observe = vi.fn();
    const stop = observeContracts(observe);
    const path = '/api/' + version + '/wheels/current/';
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
        media: 'application/json',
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
