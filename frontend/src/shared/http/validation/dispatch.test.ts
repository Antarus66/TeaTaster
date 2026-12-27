import { expect, test, vi } from 'vitest';

import {
  checkResponse,
  ContractError,
  observeContracts,
  type ContractEvent,
} from '@/shared/http/validation/dispatch';
import { mode, validationMode } from '@/shared/http/validation/policy';

test('strict test configuration, build defaults and explicit overrides', () => {
  expect(mode).toBe('strict');
  expect(validationMode(undefined, 'production')).toBe('warn');
  expect(validationMode(undefined, 'development')).toBe('strict');
  expect(validationMode('strict', 'production')).toBe('strict');
  expect(validationMode('off', 'development')).toBe('off');
  expect(() => validationMode('', 'test')).toThrow();
  expect(() => validationMode('warning', 'production')).toThrow();
});

const secret = 'PRIVATE';
const receipt = { id: secret, draft_id: '6705b1d5-3dcb-49ff-90bc-34ad16833257' };
const response = {
  path: '/api/v2/tastings/?owner=' + secret,
  method: 'POST',
  status: 201,
  media: 'application/json',
};

test('warn keeps data identical, strict rejects, off emits nothing', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const seen: ContractEvent[] = [];
  const unsubscribe = observeContracts((e) => seen.push(e));
  const value = Object.freeze(receipt);
  try {
    checkResponse(response, value, 'warn');
    expect(warn).toHaveBeenCalledOnce();
    checkResponse(response, value, 'off');
    expect(seen).toHaveLength(1);
    expect(() => checkResponse(response, value, 'strict')).toThrow(ContractError);
    expect(seen).toHaveLength(2);
    expect(seen[0]).toMatchObject({ expected: 'integer', received: 'string' });
    expect(value.id).toBe(secret);
    expect(JSON.stringify(warn.mock.calls)).not.toContain(secret);
  } finally {
    unsubscribe();
    warn.mockRestore();
  }
});

test('exact routes precede parameter segments, encoded tokens stay intact, and diagnostic values stay private', () => {
  const seen: ContractEvent[] = [];
  const unsubscribe = observeContracts((e) => seen.push(e));
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  try {
    for (const path of [
      'wheels/current/',
      'wheels/87654/',
      'public/tastings/abc%2FPRIVATE/',
      'wheels/current',
      'PRIVATE/',
    ]) {
      checkResponse(
        { ...response, method: 'GET', status: 200, path: '/api/v2/' + path + '?q=' + secret },
        { notes: secret },
        'warn',
      );
    }

    const group = { picks: [], intensities: { [secret]: secret } };
    checkResponse(
      { ...response, method: 'GET', status: 200, path: '/api/v2/tastings/87654/' },
      {
        id: 1,
        tea: { id: 2, type: 1, type_name: 'Black', name: 'Tea', archived_at: null },
        started_at: '2026-01-01T10:00:00Z',
        saved_at: '2026-01-01T11:00:00Z',
        tracking: false,
        groups: [group],
        wheel: { id: 1, published: '2026-01-01T11:00:00Z', root: 42 },
      },
      'warn',
    );
    checkResponse({ ...response, method: secret, media: 'text/' + secret }, {}, 'warn');
    expect(seen.slice(0, 3).map((e) => e.path)).toEqual([
      '/api/v2/wheels/current/',
      '/api/v2/wheels/{id}/',
      '/api/v2/public/tastings/{token}/',
    ]);
    expect(seen.slice(3).map((e) => e.outcome)).toEqual([
      'unmatched',
      'unmatched',
      'invalid',
      'unmatched',
    ]);
    expect(JSON.stringify([seen, warn.mock.calls])).not.toMatch(/PRIVATE|87654|abc%2F|\?q=/);
  } finally {
    unsubscribe();
    warn.mockRestore();
  }
});
