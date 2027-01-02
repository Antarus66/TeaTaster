import { strict as assert } from 'node:assert';
import { randomUUID } from 'node:crypto';
import { vendor } from '#verification/api/live/negotiated/cases.mjs';

// Explicit live cases: operation, response, and media are reviewed separately.
const definitions = [
  ['currentMembership', 'GET', 'membership/', [200, 403, 406, 503]],
  ['matrixGet', 'GET', 'admin/memberships/matrix/', [200, 403, 406]],
  ['matrixPatch', 'PATCH', 'admin/memberships/matrix/', [200, 400, 403, 406, 412, 428]],
  ['memberSearch', 'GET', 'admin/memberships/members/', [200, 400, 403, 406]],
  ['plansGet', 'GET', 'admin/memberships/plans/', [200, 403, 406]],
  ['plansCreate', 'POST', 'admin/memberships/plans/', [201, 400, 403, 409]],
  ['planGet', 'GET', 'admin/memberships/plans/{key}/', [200, 403, 404]],
  ['planPatch', 'PATCH', 'admin/memberships/plans/{key}/', [200, 400, 403, 404, 412, 428]],
  ['planDelete', 'DELETE', 'admin/memberships/plans/{key}/', [204, 400, 403, 404, 409, 412, 428]],
  ['grantGetAll', 'GET', 'admin/memberships/grants/', [200, 400, 403]],
  ['grantCreate', 'POST', 'admin/memberships/grants/', [200, 201, 400, 403, 404, 409]],
  ['grantGet', 'GET', 'admin/memberships/grants/{grant_id}/', [200, 403, 404]],
  ['grantDelete', 'DELETE', 'admin/memberships/grants/{grant_id}/', [200, 403, 404, 412, 428]],
  [
    'grantReplace',
    'POST',
    'admin/memberships/grants/{grant_id}/replacement/',
    [200, 400, 403, 404, 409, 412, 428],
  ],
];
const definitionsCases = Object.fromEntries(
  definitions.flatMap(([name, method, path, codes]) =>
    codes.flatMap((code) => {
      const desc = method + ' /api/v2/' + path + ' ' + code;

      if (code === 204) return [[name + code, desc]];

      if (code >= 400) return [[name + code, desc + ' application/problem+json']];

      return [
        [name + code, desc],
        ['vendor-' + name + code, desc + ' ' + vendor],
      ];
    }),
  ),
);
export const adminCases = {
  ...definitionsCases,
  memberSearchMatch: 'GET /api/v2/admin/memberships/members/ 200',
  planGetFree: 'GET /api/v2/admin/memberships/plans/{key}/ 200',
  planGetLover: 'GET /api/v2/admin/memberships/plans/{key}/ 200',
  planGetFresh: 'GET /api/v2/admin/memberships/plans/{key}/ 200',
  planGetCleanup: 'GET /api/v2/admin/memberships/plans/{key}/ 200',
  planDeleteCleanup: 'DELETE /api/v2/admin/memberships/plans/{key}/ 204',
  'vendor-planForPatch': 'GET /api/v2/admin/memberships/plans/{key}/ 200 ' + vendor,
  'vendor-grantForDelete': 'GET /api/v2/admin/memberships/grants/{grant_id}/ 200 ' + vendor,
  grantGetReplacement: 'GET /api/v2/admin/memberships/grants/{grant_id}/ 200',
};
const bad = '"expired"';
const missingId = '00000000-0000-4000-8000-000000000001';
const when = '2027-01-01T00:00:00Z';
const headers = { accept: vendor };

export async function membershipAdmin(call, userId, displayName) {
  const planInput = (key, priority) => ({
    key,
    name: 'Reviewed plan',
    priority,
    benefits: ['premium_wheels'],
    is_active: true,
  });
  const grantInput = (operation_id) => ({
    identity: userId,
    plan: 'lover',
    starts_at: when,
    ends_at: null,
    operation_id,
  });
  const planId = 'check-' + randomUUID().slice(0, 8);
  const otherPlan = 'check-' + randomUUID().slice(0, 8);
  const plan = planInput(planId, 991);
  const vendorPlan = planInput(otherPlan, 992);
  const idOptions = { key: planId };
  const missing = { key: 'missing-' + randomUUID().slice(0, 8), grant_id: missingId };
  const valid = grantInput(randomUUID());
  const other = grantInput(randomUUID());
  await call('memberSearch403', { anonymous: true, query: '?search=member' });
  await call('memberSearch406', { accept: 'text/html', query: '?search=member' });
  await call('memberSearch400', { query: '?search=x' });
  await call('memberSearch200', { query: '?search=not-a-member-12345' });
  await call('vendor-memberSearch200', { ...headers, query: '?search=not-a-member-12345' });
  const term = displayName.trim().split(/\s+/)[0].slice(0, 3);
  assert.ok(term.length >= 2);
  const matches = await call('memberSearchMatch', { query: '?search=' + encodeURIComponent(term) });
  assert.ok(matches.results.some((item) => item.id === userId));

  await call('currentMembership403', { anonymous: true });
  await call('currentMembership406', { accept: 'text/html' });
  const current = await call('currentMembership200');
  const vendorCurrent = await call('vendor-currentMembership200', headers);
  assert.deepEqual(vendorCurrent.data, current);
  await call('matrixGet403', { anonymous: true });
  await call('matrixGet406', { accept: 'text/html' });
  await call('matrixPatch403', { anonymous: true, body: {} });
  await call('matrixPatch406', { accept: 'text/html', body: {} });
  const matrix = await call('matrixGet200', { capture: true });
  const vendorMatrix = await call('vendor-matrixGet200', { ...headers, capture: true });
  const unchanged = { plans: matrix.data.plans.map(({ key, benefits }) => ({ key, benefits })) };
  await call('matrixPatch428', { body: unchanged });
  await call('matrixPatch412', { body: unchanged, ifMatch: bad });
  await call('matrixPatch400', { body: {}, ifMatch: matrix.etag });
  await call('matrixPatch200', { body: unchanged, ifMatch: matrix.etag });
  await call('vendor-matrixPatch200', { ...headers, body: unchanged, ifMatch: vendorMatrix.etag });

  // Denials apply to every protected endpoint independently.
  for (const prefix of [
    'plansGet',
    'plansCreate',
    'planGet',
    'planPatch',
    'planDelete',
    'grantGetAll',
    'grantCreate',
    'grantGet',
    'grantDelete',
    'grantReplace',
  ]) {
    await call(prefix + '403', {
      ...missing,
      anonymous: true,
      body: prefix.includes('Create') ? {} : undefined,
    });
  }

  await call('plansGet406', { accept: 'text/html' });
  await call('plansGet200');
  await call('vendor-plansGet200', headers);
  await call('plansCreate400', { body: {} });
  const created = await call('plansCreate201', { body: plan, capture: true });
  await call('vendor-plansCreate201', { ...headers, body: vendorPlan });
  await call('plansCreate409', { body: plan });
  await call('planGet404', missing);
  const found = await call('planGet200', { ...idOptions, capture: true });
  await call('vendor-planGet200', { ...idOptions, ...headers });
  await call('planPatch404', { ...missing, body: { name: 'None' }, ifMatch: bad });
  await call('planPatch428', { ...idOptions, body: { name: 'Renamed' } });
  await call('planPatch412', { ...idOptions, body: { name: 'Renamed' }, ifMatch: bad });
  await call('planPatch400', { ...idOptions, body: { priority: -1 }, ifMatch: found.etag });
  await call('planPatch200', {
    ...idOptions,
    body: { name: 'Renamed' },
    ifMatch: found.etag,
    capture: true,
  });
  const vendorPlanRead = await call('vendor-planForPatch', {
    ...idOptions,
    ...headers,
    capture: true,
  });
  await call('vendor-planPatch200', {
    ...idOptions,
    ...headers,
    body: { name: 'Reviewed plan' },
    ifMatch: vendorPlanRead.etag,
  });
  await call('planDelete404', { ...missing, ifMatch: bad });
  await call('planDelete428', idOptions);
  await call('planDelete412', { ...idOptions, ifMatch: bad });
  const free = await call('planGetFree', { key: 'free', capture: true });
  await call('planDelete400', { key: 'free', ifMatch: free.etag });
  const existing = await call('planGetLover', { key: 'lover', capture: true });
  const issued = await call('grantCreate201', { body: valid, capture: true });
  await call('vendor-grantCreate201', { ...headers, body: other });
  const grantId = issued.data.id;
  await call('grantCreate200', { body: valid });
  await call('vendor-grantCreate200', { ...headers, body: other });
  await call('grantCreate400', { body: {} });
  await call('grantCreate404', { body: { ...grantInput(randomUUID()), plan: 'absent' } });
  await call('grantCreate409', { body: { ...valid, reason: 'changed' } });
  await call('grantGetAll400', { query: '?page=0' });
  await call('grantGetAll200');
  await call('vendor-grantGetAll200', headers);
  await call('grantGet404', missing);
  const detail = await call('grantGet200', { grant_id: grantId, capture: true });
  await call('vendor-grantGet200', { grant_id: grantId, ...headers });
  await call('planDelete409', { key: 'lover', ifMatch: existing.etag });
  await call('grantReplace404', { ...missing, body: {}, ifMatch: bad });
  await call('grantReplace428', {
    grant_id: grantId,
    body: { plan: 'master', starts_at: when, ends_at: null, operation_id: randomUUID() },
  });
  await call('grantReplace412', {
    grant_id: grantId,
    body: { plan: 'master', starts_at: when, ends_at: null, operation_id: randomUUID() },
    ifMatch: bad,
  });
  await call('grantReplace400', { grant_id: grantId, body: {}, ifMatch: detail.etag });
  const replacement = {
    plan: 'master',
    starts_at: when,
    ends_at: null,
    operation_id: randomUUID(),
  };
  const revised = await call('grantReplace200', {
    grant_id: grantId,
    body: replacement,
    ifMatch: detail.etag,
  });
  await call('vendor-grantReplace200', {
    grant_id: grantId,
    ...headers,
    body: replacement,
    ifMatch: detail.etag,
  });
  await call('grantReplace409', {
    grant_id: grantId,
    body: { ...replacement, reason: 'different' },
    ifMatch: detail.etag,
  });
  const replacementId = revised.id;
  await call('grantDelete404', { ...missing, ifMatch: bad });
  await call('grantDelete428', { grant_id: replacementId });
  await call('grantDelete412', { grant_id: replacementId, ifMatch: bad });
  const beforeDelete = await call('grantGetReplacement', {
    grant_id: replacementId,
    capture: true,
  });
  await call('grantDelete200', {
    grant_id: replacementId,
    ifMatch: beforeDelete.etag,
    capture: true,
  });
  const vendorGrantRead = await call('vendor-grantForDelete', {
    grant_id: replacementId,
    ...headers,
    capture: true,
  });
  await call('vendor-grantDelete200', {
    grant_id: replacementId,
    ...headers,
    ifMatch: vendorGrantRead.etag,
  });
  const fresh = await call('planGetFresh', { ...idOptions, capture: true });
  await call('planDelete204', { ...idOptions, ifMatch: fresh.etag });
  const cleanup = await call('planGetCleanup', { key: otherPlan, capture: true });
  await call('planDeleteCleanup', { key: otherPlan, ifMatch: cleanup.etag });
  assert.ok(created.data.key);
}
