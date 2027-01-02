import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { offered } from '#verification/openapi/cases/controls.mjs';
import { api, navigate } from '@/shared/http/client';
import { resetDiscovery } from '@/shared/http/navigation/session';
import { checkResponse, ContractError } from '@/shared/http/validation/dispatch';

vi.mock('@/shared/http/validation/policy', () => ({ mode: 'warn' }));

const vendor = 'application/vnd.tea-taster+json';
const json = 'application/json';
const reply = vi.fn<typeof fetch>();
const owner = {
  id: '1063c1a8-a2b7-4ee2-8c94-71fadb8e3441',
  name: 'Member',
  method: 'github',
  email: null,
  receipt: null,
  protected: false,
};
const snapshot = {
  schema_version: 1,
  created_at: '2026-10-12T10:00:00Z',
  account: owner,
  teas: [],
  tastings: [],
  terms: [],
  observations: [],
  picks: [],
  grants: [],
  memberships: [],
  purged: [],
};

function envelope(path: string, data: object) {
  return { data, ...offered({ path: '/api/v2/' + path, method: 'GET' }, data) };
}

function answer(data: object, media = vendor) {
  reply.mockResolvedValueOnce(Response.json(data, { headers: { 'Content-Type': media } }));
}

beforeEach(() => {
  vi.stubGlobal('fetch', reply.mockReset());
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  resetDiscovery();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test('a matching owner does not make an incomplete negotiated download safe in warn mode', async () => {
  const user = {
    id: owner.id,
    name: owner.name,
    image: null,
    membership: { key: 'free', name: 'Free', benefits: [], ends_at: null, fallback: null },
    premium_styles: false,
    role: 'member',
  };
  answer(envelope('session/', { user, csrf: 'sample' }));
  await navigate('v2_session');
  const details = envelope('account/', owner);
  const href = '/api/v2/account/export/';
  answer({ ...details, _links: { ...details._links, 'export-account': { href } } });
  const from = await navigate<object>('v2_account', { relation: 'account' });
  const download = () => navigate('v2_export_account', { relation: 'export-account', from });
  answer(envelope('account/export/', { ...snapshot, tastings: undefined }));
  await expect(download()).rejects.toThrow(ContractError);
  const complete = envelope('account/export/', snapshot);
  answer(complete);
  await expect(download()).resolves.toEqual(complete);
});

test.each([json, vendor])('checks private fields in %s without logging data', async (media) => {
  for (const [path, data, invalid] of [
    ['account/', owner, { ...owner, protected: 'false' }],
    ['account/', owner, { ...owner, access_token: 'PRIVATE' }],
    ['account/export/', snapshot, { ...snapshot, account: { ...owner, secret: 'PRIVATE' } }],
    [
      'account/export/',
      snapshot,
      { ...snapshot, grants: [{ tasting_id: 1, include_notes: false, token: 'PRIVATE' }] },
    ],
  ] as const) {
    const body = (value: object) => (media === vendor ? envelope(path, value) : value);
    answer(body(data), media);
    await expect(api(path)).resolves.toEqual(body(data));
    answer(body(invalid), media);
    await expect(api(path)).rejects.toThrow(ContractError);
    const key = { path: '/api/v2/' + path, method: 'GET', status: 200, media };
    expect(() => checkResponse(key, body(invalid), 'off')).toThrow(ContractError);
  }

  expect(JSON.stringify(vi.mocked(console.warn).mock.calls)).not.toContain('PRIVATE');
});

test('plain account JSON cannot use duplicate fields to obscure a malformed value', async () => {
  const body = JSON.stringify(snapshot).replace('"grants":', '"grants":false,"grants":');
  reply.mockResolvedValueOnce(new Response(body, { headers: { 'Content-Type': json } }));
  await expect(api('account/export/')).rejects.toThrow('Ambiguous response');
});

test('warn keeps other reads and account HTTP failures unchanged', async () => {
  answer({ unrelated: true }, json);
  await expect(api('account/terms/')).resolves.toEqual({ unrelated: true });
  expect(console.warn).toHaveBeenCalledOnce();
  reply.mockResolvedValueOnce(new Response(null, { status: 403 }));
  await expect(api('account/export/')).rejects.toMatchObject({ status: 403 });
});
