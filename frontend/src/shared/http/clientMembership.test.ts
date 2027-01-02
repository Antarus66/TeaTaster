import { afterEach, expect, test, vi } from 'vitest';
import { navigate } from '@/shared/http/client';
import {
  beginSession,
  observation,
  published,
  resetDiscovery,
} from '@/shared/http/navigation/session';

const identity = '11111111-1111-4111-8111-111111111111';
const id = '22222222-2222-4222-8222-222222222222';
const href = '/api/v2/admin/memberships/grants/';
const receipt = {
  data: {
    id,
    identity,
    member: 'Alex',
    plan: 'lover',
    starts_at: '2027-01-02T00:00:00Z',
    ends_at: null,
    revoked_at: null,
    created_at: '2027-01-02T00:00:00Z',
    version: 1,
    reason: '',
  },
  _links: { self: { href: href + id + '/' } },
  _actions: {
    'revoke-grant': {
      href: href + id + '/',
      method: 'DELETE',
      type: 'application/json',
      input: 'revoke-membership-grant',
      values: {},
      requires: ['csrf', 'if-match'],
      validator: 'self',
    },
    'replace-grant': {
      href: href + id + '/replacement/',
      method: 'POST',
      type: 'application/json',
      input: 'replace-membership-grant',
      values: {},
      requires: ['csrf', 'if-match'],
      validator: 'self',
    },
  },
};
afterEach(() => {
  resetDiscovery();
  vi.unstubAllGlobals();
});
test('a successful grant creation accepts the returned UUID and publishes its proof', async () => {
  await beginSession(async () => ({
    data: { user: { id: identity }, csrf: 'csrf' },
    _links: {},
    _actions: {},
  }));
  const { context } = await observation();
  const page = {
    data: { results: [], total: 0, page: 1, page_size: 50 },
    _links: { self: { href } },
    _actions: {
      'create-grant': {
        href,
        method: 'POST',
        type: 'application/json',
        input: 'create-membership-grant',
        values: {},
        requires: ['csrf'],
      },
    },
  };
  published(context, page, { operation: 'v2_membership_grants', href, tag: null });
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify(receipt), {
          status: 201,
          headers: { 'Content-Type': 'application/vnd.tea-taster+json', ETag: '"v1"' },
        }),
      ),
  );
  const result = await navigate('v2_create_membership_grant', {
    relation: 'create-grant',
    from: page,
    body: {
      identity,
      plan: 'lover',
      starts_at: '2027-01-02T00:00:00Z',
      ends_at: null,
      operation_id: id,
    },
  });
  expect(result).toEqual(receipt);
});
