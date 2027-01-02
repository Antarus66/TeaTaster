import { expect, test } from 'vitest';
import { actionInput } from '@/shared/http/navigation/actions';
import { target } from '@/shared/http/navigation/targets';
import type { Observation } from '@/shared/http/navigation/session';

const grantId = '2276aa51-3371-40c4-80e7-3466f7198b1c';
const base: Observation = {
  epoch: 1,
  operation: 'v2_session',
  href: '/api/v2/session/',
  tag: null,
  controls: {
    _links: { 'membership-grants': { href: '/api/v2/admin/memberships/grants/' } },
    _actions: {},
  },
};
test('admin search expands only bounded known filters', () => {
  expect(
    target(
      'v2_membership_grants',
      { relation: 'membership-grants', query: { search: 'Tea', page: 2 } },
      base,
    ).href,
  ).toBe('/api/v2/admin/memberships/grants/?search=Tea&page=2');
  expect(() =>
    target('v2_membership_grants', { relation: 'membership-grants', query: { other: 'x' } }, base),
  ).toThrow();
  expect(() =>
    target('v2_membership_grants', { relation: 'membership-grants', query: { page: 0 } }, base),
  ).toThrow();
});
test('grant templates require a UUID and matching route', () => {
  const page: Observation = {
    ...base,
    operation: 'v2_membership_grants',
    href: '/api/v2/admin/memberships/grants/',
    controls: {
      data: { results: [{ id: grantId }] },
      _links: { grant: { href: '/api/v2/admin/memberships/grants/{id}/' } },
      _actions: {},
    },
  };
  expect(target('v2_membership_grant', { relation: 'grant', id: grantId }, page).href).toContain(
    grantId,
  );
  expect(() => target('v2_membership_grant', { relation: 'grant', id: '../bad' }, page)).toThrow();
  expect(() => target('v2_membership_grant', { relation: 'grant', id: 42 }, page)).toThrow();
});
test('conditional delete requires the reviewed strong validator', () => {
  const action = {
    href: `/api/v2/admin/memberships/grants/${grantId}/`,
    method: 'DELETE',
    type: 'application/json',
    input: 'revoke-membership-grant',
    values: {},
    requires: ['csrf', 'if-match'],
    validator: 'self',
  };
  expect(
    actionInput('v2_revoke_membership_grant', 'revoke-grant', action, undefined, '"v1"', false)
      .ifMatch,
  ).toBe('"v1"');
  expect(() =>
    actionInput('v2_revoke_membership_grant', 'revoke-grant', action, undefined, null, false),
  ).toThrow();
  expect(() =>
    actionInput(
      'v2_revoke_membership_grant',
      'revoke-grant',
      { ...action, validator: '"other"' },
      undefined,
      '"v1"',
      false,
    ),
  ).toThrow();
});
test('matrix rejects unknown fields, duplicates and invalid benefit keys', () => {
  const action = {
    href: '/api/v2/admin/memberships/matrix/',
    method: 'PATCH',
    type: 'application/json',
    input: 'update-membership-matrix',
    values: {},
    requires: ['csrf', 'if-match'],
    validator: 'self',
  };
  const check = (body: unknown) =>
    actionInput('v2_update_membership_matrix', 'update-matrix', action, body, '"v1"', false);
  expect(check({ plans: [{ key: 'free', benefits: ['premium_wheels'] }] }).ifMatch).toBe('"v1"');
  expect(() => check({ plans: [{ key: 'free', benefits: ['x', 'x'] }] })).toThrow();
  expect(() => check({ plans: [{ key: '../free', benefits: [] }] })).toThrow();
  expect(() => check({ plans: [{ key: 'free', benefits: [], extra: true }] })).toThrow();
});

test('invitation acceptance refuses a different current account', async () => {
  const { beginSession, observation, resetDiscovery } =
    await import('@/shared/http/navigation/session');
  const identity = '11111111-1111-4111-8111-111111111111';
  await beginSession(async () => ({
    data: { user: { id: identity }, csrf: 'sample' },
    _links: {},
    _actions: {},
  }));
  const { context } = await observation();
  const inspection: Observation = {
    ...context,
    operation: 'v2_resume_membership_invitation',
    controls: {
      _links: {},
      _actions: {
        'membership-invitation-accept': {
          href: '/api/v2/membership-invitations/accept/',
          method: 'POST',
          type: 'application/json',
          input: 'membership-invitation-accept',
          values: {},
          requires: ['csrf'],
        },
      },
    },
  };
  expect(() =>
    target(
      'v2_accept_membership_invitation',
      { relation: 'membership-invitation-accept', body: { identity: grantId, confirm: true } },
      inspection,
    ),
  ).toThrow('Account changed');
  expect(
    target(
      'v2_accept_membership_invitation',
      { relation: 'membership-invitation-accept', body: { identity, confirm: true } },
      inspection,
    ).method,
  ).toBe('POST');
  resetDiscovery();
});
