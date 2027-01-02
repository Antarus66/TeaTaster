import { adminCases } from '#verification/api/live/membership/administration.mjs';
import { invitationCoverage } from '#verification/api/membership/invitation-cases.mjs';
import { passwordCases } from '#verification/api/password/cases.mjs';
import { resourceCases, resourceProbes } from '#verification/api/resources.mjs';
import { negotiatedCases, vendor } from '#verification/api/live/negotiated/cases.mjs';

export const citrusCases = {
  citrusAlternative: 'GET /api/v2/wheels/current/ 200',
  citrusPinned: 'GET /api/v2/wheels/{id}/ 200',
  'vendor-citrusPinned': 'GET /api/v2/wheels/{id}/ 200 ' + vendor,
  citrusDefault: 'GET /api/v2/wheels/current/ 200',
  'vendor-citrusDefault': 'GET /api/v2/wheels/current/ 200 ' + vendor,
  citrusTeas: 'GET /api/v2/teas/ 200',
  citrusSubgroup: 'POST /api/v2/tastings/ 400 application/problem+json',
  citrusForeign: 'POST /api/v2/tastings/ 400 application/problem+json',
  citrusSave: 'POST /api/v2/tastings/ 201',
  'vendor-citrusReplay': 'POST /api/v2/tastings/ 200 ' + vendor,
  citrusWithdrawn: 'GET /api/v2/wheels/current/ 200',
  citrusMismatched: 'GET /api/v2/wheels/{id}/ 404 application/problem+json',
  citrusHistorical: 'GET /api/v2/wheels/{id}/ 200',
  citrusOwner: 'GET /api/v2/tastings/{id}/ 200',
  'vendor-citrusOwner': 'GET /api/v2/tastings/{id}/ 200 ' + vendor,
  citrusDenied: 'GET /api/v2/tastings/{id}/ 403 application/problem+json',
  citrusGrant: 'GET /api/v2/tastings/{id}/sharing/ 200',
  citrusIssue: 'PATCH /api/v2/tastings/{id}/sharing/ 200',
  citrusPublic: 'GET /api/v2/public/tastings/{token}/ 200',
  'vendor-citrusPublic': 'GET /api/v2/public/tastings/{token}/ 200 ' + vendor,
  citrusRevoke: 'PATCH /api/v2/tastings/{id}/sharing/ 200',
  citrusRevoked: 'GET /api/v2/public/tastings/{token}/ 404 application/problem+json',
};

// Reviewed behaviors are independent of generation. Two cases can share the same validator.
function illustratedCases() {
  const cases = {};

  for (const name of [
    'ink-currents',
    'ripple-pools',
    'mountain-fan',
    'lotus',
    'First',
    'Second',
    'Pools',
    'Fan',
    'Flowers',
  ]) {
    cases[name + 'Pinned'] = citrusCases.citrusPinned;
    cases['vendor-' + name + 'Pinned'] = citrusCases['vendor-citrusPinned'];

    if (process.env.TEA_TEST_FLAGS !== 'on') {
      cases[name + 'Save'] = citrusCases.citrusForeign;
      continue;
    }

    for (const key of ['Save', 'Owner', 'Grant', 'Issue', 'Public', 'Revoke', 'Revoked']) {
      cases[name + key] = citrusCases['citrus' + key];
    }

    cases['vendor-' + name + 'Replay'] = citrusCases['vendor-citrusReplay'];
    cases[name + 'Conflict'] = 'POST /api/v2/tastings/ 409 application/problem+json';
  }

  return cases;
}

function orderCases() {
  const cases = {
    ...adminCases,
    'vendor-orderSession': 'GET /api/v2/session/ 200 ' + vendor,
    orderPinned: 'GET /api/v2/wheels/{id}/ 200',
    'vendor-orderPinned': 'GET /api/v2/wheels/{id}/ 200 ' + vendor,
  };

  for (const stage of ['Initial', 'Mixed', 'Hidden', 'Empty', 'Restored']) {
    for (const client of ['Shell', 'Tasting']) {
      const name = 'order' + stage + client;
      cases[name] = 'GET /api/v2/wheels/current/ 200';
      cases['vendor-' + name] = cases[name] + ' ' + vendor;
    }
  }

  return cases;
}

const cases = {
  ...orderCases(),
  rightsGuest: 'GET /api/v2/account/ 403 application/problem+json',
  rightsFormat: 'GET /api/v2/account/ 406 application/problem+json',
  rightsUnavailable: 'GET /api/v2/account/ 503 application/problem+json',
  rights: 'GET /api/v2/account/ 200',
  rightsSession: 'GET /api/v2/session/ 200',
  rightsOffer: 'GET /api/v2/account/ 200 ' + vendor,
  rightsEmpty: 'GET /api/v2/account/export/ 200',
  exportBeforeProof: 'GET /api/v2/account/export/ 403 application/problem+json',
  exportFormat: 'GET /api/v2/account/export/ 406 application/problem+json',
  exportUnavailable: 'GET /api/v2/account/export/ 503 application/problem+json',
  exportSession: 'GET /api/v2/session/ 200',
  exportOffer: 'GET /api/v2/account/ 200 ' + vendor,
  exportPlain: 'GET /api/v2/account/export/ 200',
  exportNegotiated: 'GET /api/v2/account/export/ 200 ' + vendor,
  eraseSession: 'GET /api/v2/session/ 200',
  eraseOffer: 'GET /api/v2/account/ 200 ' + vendor,
  eraseStale: 'DELETE /api/v2/account/ 403 application/problem+json',
  eraseCsrf: 'DELETE /api/v2/account/ 403 application/problem+json',
  eraseInvalid: 'DELETE /api/v2/account/ 400 application/problem+json',
  eraseFormat: 'DELETE /api/v2/account/ 406 application/problem+json',
  eraseForm: 'DELETE /api/v2/account/ 415 application/problem+json',
  eraseUnavailable: 'DELETE /api/v2/account/ 503 application/problem+json',
  erase: 'DELETE /api/v2/account/ 204',
  eraseRepeated: 'DELETE /api/v2/account/ 403 application/problem+json',
  erasedSession: 'GET /api/v2/session/ 200',
  returnTerms: 'GET /api/v2/account/terms/ 200',
  returnAgreement: 'POST /api/v2/account/terms/ 200',
  returnRights: 'GET /api/v2/account/ 200',
  noticePlain: 'GET /api/v2/account/terms/ 200',
  noticeOffer: 'GET /api/v2/account/terms/ 200 ' + vendor,
  noticeSaved: 'GET /api/v2/account/terms/ 200 ' + vendor,
  dismissInvalid: 'POST /api/v2/account/terms/dismissals/ 400 application/problem+json',
  dismissCsrf: 'POST /api/v2/account/terms/dismissals/ 403 application/problem+json',
  dismissFormat: 'POST /api/v2/account/terms/dismissals/ 406 application/problem+json',
  dismissStale: 'POST /api/v2/account/terms/dismissals/ 409 application/problem+json',
  dismissForm: 'POST /api/v2/account/terms/dismissals/ 415 application/problem+json',
  dismissNotice: 'POST /api/v2/account/terms/dismissals/ 204',
  dismissAgain: 'POST /api/v2/account/terms/dismissals/ 204',
  termsPending: 'GET /api/v2/account/terms/ 200',
  otherTerms: 'GET /api/v2/account/terms/ 200',
  otherAgreement: 'POST /api/v2/account/terms/ 200',
  termsGuest: 'GET /api/v2/account/terms/ 403 application/problem+json',
  termsFormat: 'GET /api/v2/account/terms/ 406 application/problem+json',
  termsDuplicate: 'POST /api/v2/account/terms/ 200',
  termsMalformed: 'POST /api/v2/account/terms/ 400 application/problem+json',
  termsCsrf: 'POST /api/v2/account/terms/ 403 application/problem+json',
  termsPostFormat: 'POST /api/v2/account/terms/ 406 application/problem+json',
  termsStale: 'POST /api/v2/account/terms/ 409 application/problem+json',
  termsForm: 'POST /api/v2/account/terms/ 415 application/problem+json',
  ...resourceCases(),
  ...negotiatedCases(),
  ...citrusCases,
  ...illustratedCases(),
  illustratedTeas: 'GET /api/v2/teas/ 200',
  plainTea: 'GET /api/v2/teas/{id}/ 200',
  plainWrongVariant: 'PATCH /api/v2/teas/{id}/ 412 application/problem+json',
  v2Current: 'GET /api/v2/wheels/current/ 200',
  v2CurrentTasting: 'GET /api/v2/wheels/current/ 200',
  v2Pinned: 'GET /api/v2/wheels/{id}/ 200',
  v2Room: 'GET /api/v2/wheels/{id}/ 200',
  v2Glazed: 'GET /api/v2/wheels/{id}/ 200',
  v2Shino: 'GET /api/v2/wheels/{id}/ 200',
  v2Lotus: 'GET /api/v2/wheels/{id}/ 200',
  v2Mountains: 'GET /api/v2/wheels/{id}/ 200',
  v2DefaultMountains: 'GET /api/v2/wheels/current/ 200',
  v2DefaultShino: 'GET /api/v2/wheels/current/ 200',
  v2DefaultRoom: 'GET /api/v2/wheels/current/ 200',
  v2MountainsOff: 'GET /api/v2/wheels/current/ 200',
  v2MountainsHidden: 'GET /api/v2/wheels/{id}/ 200',
  v2Restored: 'GET /api/v2/wheels/current/ 200',
  v2Historic: 'GET /api/v2/wheels/{id}/ 200',
  v2MissingCurrent: 'GET /api/v2/wheels/current/ 404 application/problem+json',
  v2MissingPinned: 'GET /api/v2/wheels/{id}/ 404 application/problem+json',
  v2CurrentFormat: 'GET /api/v2/wheels/current/ 406 application/problem+json',
  v2PinnedFormat: 'GET /api/v2/wheels/{id}/ 406 application/problem+json',
  ready: 'GET /api/v1/ready/ 200',
  outage: 'GET /api/v1/ready/ 503',
  ...passwordCases(),
  ...invitationCoverage(),
};

export function operationPath(path) {
  const match = /^\/api\/(v1|v2)\/(.+)$/.exec(path);

  if (!match || (match[1] === 'v1' && match[2] !== 'ready/')) {
    throw Error('Unsupported API version');
  }

  return { version: match[1], relative: match[2] };
}

const contracts = Object.entries(cases).map(([name, description]) => {
  const [method, route, code, media = 'application/json'] = description.split(' ');
  return {
    name,
    method,
    path: route,
    status: Number(code),
    media: code === '204' ? null : media,
    outcome: code === '204' ? 'empty' : 'valid',
  };
});

// These are HTTP protocol checks outside the generated JSON operations.
const probes = {
  headAccount: 'HEAD /api/v2/account/ 200',
  headExport: 'HEAD /api/v2/account/export/ 200',
  ...resourceProbes(),
  vendorTeaHead: 'HEAD /api/v2/teas/{id}/ 200 ' + vendor,
  headV2Current: 'HEAD /api/v2/wheels/current/ 200',
  headV2Pinned: 'HEAD /api/v2/wheels/{id}/ 200',
  headV2Missing: 'HEAD /api/v2/wheels/{id}/ 404 application/problem+json',
  v2WheelOptions: 'OPTIONS /api/v2/wheels/current/ 200',
  v2WheelMethod: 'PUT /api/v2/wheels/{id}/ 405 application/problem+json',
  swagger: 'GET /api/v1/swagger/ 200 text/html',
  redoc: 'GET /api/v1/redoc/ 200 text/html',
  headReady: 'HEAD /api/v1/ready/ 200',
  headOutage: 'HEAD /api/v1/ready/ 503',
};

export const plan = [
  ...contracts,
  ...Object.entries(probes).map(([name, description]) => {
    const [method, route, code, media = 'application/json'] = description.split(' ');
    return {
      name,
      method,
      path: route,
      status: Number(code),
      media,
      outcome: 'protocol',
    };
  }),
];

export function requireStrict(mode) {
  if (mode !== 'strict') throw Error('Run the API gate with NEXT_PUBLIC_API_VALIDATION=strict.');
}

export function requireCase(expected, event) {
  for (const field of ['method', 'path', 'status', 'media', 'outcome']) {
    if (expected[field] !== event?.[field]) {
      throw Error(
        'Check ' + expected.name + ' ' + field + ' against the candidate and dispatcher.',
      );
    }
  }
}

export function requireExecution(expected, checks) {
  if (expected.outcome !== 'valid') {
    if (checks.length) throw Error('Unexpected JSON check on an empty response');

    return;
  }

  if (checks.length !== 1 || !checks[0].passed) {
    throw Error('Expected exactly one successful validator invocation');
  }

  requireCase(expected, { ...checks[0], outcome: 'valid' });
}

export function checkEvidence(results, mode) {
  requireStrict(mode);

  if (results.length !== plan.length) throw Error('Incomplete API case count.');

  for (const expected of plan) {
    requireCase(
      expected,
      results.find((result) => result.name === expected.name),
    );
  }
}

function key(method, path, code, media) {
  return [method, path, code, media ?? 'empty'].join(' ');
}

function responseMedia(schema, definition) {
  let response = definition;
  const visited = new Set();

  while (response.$ref) {
    const reference = response.$ref;

    if (!reference.startsWith('#/') || visited.has(reference)) {
      throw Error('Unsupported or circular response reference');
    }

    visited.add(reference);
    response = reference
      .slice(2)
      .split('/')
      .reduce((value, part) => value[part.replaceAll('~1', '/').replaceAll('~0', '~')], schema);
  }

  return Object.keys(response.content ?? {});
}

export function checkInventory(schema) {
  const remaining = new Set(
    contracts.map((item) => key(item.method, item.path, item.status, item.media)),
  );

  for (const [path, resource] of Object.entries(schema.paths)) {
    for (const [method, operation] of Object.entries(resource)) {
      if (!/^(get|post|put|delete|patch|head|trace|options)$/.test(method)) continue;

      for (const [code, response] of Object.entries(operation.responses)) {
        const types = responseMedia(schema, response);

        for (const media of types.length ? types : [null]) {
          const contract = key(method.toUpperCase(), path, code, media);

          if (!remaining.delete(contract)) {
            throw Error('Add or update live coverage for ' + contract);
          }
        }
      }
    }
  }

  if (remaining.size) throw Error('Missing published contract for ' + [...remaining].join(', '));
}
