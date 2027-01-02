import { problemExample } from '#verification/openapi/cases/problems.mjs';
import { vendorCases } from '#verification/openapi/cases/vendor.mjs';

// Independently reviewed examples for membership administration.
const prefix = '/api/v2/';
const uid = 'eccf929a-094f-4fb9-84d9-58c0ef71e8a4';
const date = '2026-08-15T14:00:00Z';
const plan = {
  key: 'lover',
  name: 'Tea Lover',
  priority: 10,
  benefits: ['premium_wheels'],
  is_active: true,
};
const grant = {
  id: uid,
  identity: uid,
  member: 'Alex',
  plan: 'lover',
  starts_at: date,
  ends_at: null,
  revoked_at: null,
  created_at: date,
  version: 1,
  reason: '',
};
const page = { results: [grant], total: 1, page: 1, page_size: 50 };
const members = { results: [{ id: uid, name: 'Alex' }], has_more: false };
const routes = [
  ['GET', 'admin/memberships/members/', members, [400, 403, 406]],
  ['GET', 'admin/memberships/plans/', [plan], [403, 406]],
  ['POST', 'admin/memberships/plans/', plan, [400, 403, 409], 201],
  ['GET', 'admin/memberships/plans/{key}/', plan, [403, 404]],
  ['PATCH', 'admin/memberships/plans/{key}/', plan, [400, 403, 404, 412, 428]],
  ['DELETE', 'admin/memberships/plans/{key}/', null, [400, 403, 404, 409, 412, 428], 204],
  ['GET', 'admin/memberships/grants/', page, [400, 403]],
  ['POST', 'admin/memberships/grants/', grant, [400, 403, 404, 409], 201],
  ['POST', 'admin/memberships/grants/', grant, [], 200],
  ['GET', 'admin/memberships/grants/{grant_id}/', grant, [403, 404]],
  ['DELETE', 'admin/memberships/grants/{grant_id}/', grant, [403, 404, 412, 428]],
  [
    'POST',
    'admin/memberships/grants/{grant_id}/replacement/',
    grant,
    [400, 403, 404, 409, 412, 428],
  ],
];

function invalid(body) {
  if (Array.isArray(body)) return { values: [[{}]], paths: ['/0/benefits'] };

  if ('has_more' in body) return { values: [{ ...body, has_more: 'yes' }], paths: ['/has_more'] };

  if ('results' in body) return { values: [{ ...body, total: 'many' }], paths: ['/total'] };

  if ('features' in body) return { values: [{ ...body, features: [4] }], paths: ['/features/0'] };

  if ('identity' in body) return { values: [{ ...body, version: 'one' }], paths: ['/version'] };

  return { values: [{ ...body, key: 1 }], paths: ['/key'] };
}
const successes = routes.map(([method, path, body, , status = 200]) => {
  const row = {
    method,
    path: prefix + path,
    status: String(status),
    media: status === 204 ? null : 'application/json',
  };

  if (status === 204) return row;

  const bad = invalid(body);
  return { ...row, valid: [body], invalid: bad.values, invalidPaths: bad.paths };
});
export const membershipExamples = [
  ...successes,
  ...vendorCases(successes),
  ...routes.flatMap(([method, path, , errors]) =>
    errors.map((status) => problemExample(method, prefix + path, status)),
  ),
];
