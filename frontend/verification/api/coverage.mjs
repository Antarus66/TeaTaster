import { resourceCases, resourceProbes } from '#verification/api/resources.mjs';
import { negotiatedCases, vendor } from '#verification/api/live/negotiated/cases.mjs';

// Reviewed behaviors are independent of generation. Two cases can share the same validator.
const cases = {
  ...resourceCases(),
  ...negotiatedCases(),
  plainTea: 'GET /api/v2/teas/{id}/ 200',
  plainWrongVariant: 'PATCH /api/v2/teas/{id}/ 412 application/problem+json',
  versionOneReplay: 'POST /api/v1/tastings/ 200',
  versionTwoReplay: 'POST /api/v2/tastings/ 200',
  versionTwoPurged: 'POST /api/v2/tastings/ 200',
  v2Current: 'GET /api/v2/wheels/current/ 200',
  v2CurrentTasting: 'GET /api/v2/wheels/current/ 200',
  v2Pinned: 'GET /api/v2/wheels/{id}/ 200',
  v2Historic: 'GET /api/v2/wheels/{id}/ 200',
  historic: 'GET /api/v1/wheels/{id}/ 200',
  v2MissingCurrent: 'GET /api/v2/wheels/current/ 404 application/problem+json',
  v2MissingPinned: 'GET /api/v2/wheels/{id}/ 404 application/problem+json',
  v2CurrentFormat: 'GET /api/v2/wheels/current/ 406 application/problem+json',
  v2PinnedFormat: 'GET /api/v2/wheels/{id}/ 406 application/problem+json',
  ready: 'GET /api/v1/ready/ 200',
  outage: 'GET /api/v1/ready/ 503',
  guest: 'GET /api/v1/session/ 200',
  member: 'GET /api/v1/session/ 200',
  logout: 'POST /api/v1/logout/ 204',
  loggedOut: 'GET /api/v1/session/ 200',
  current: 'GET /api/v1/wheels/current/ 200',
  pinned: 'GET /api/v1/wheels/{id}/ 200',
  kinds: 'GET /api/v1/tea-types/ 200',
  emptyTeas: 'GET /api/v1/teas/ 200',
  createTea: 'POST /api/v1/teas/ 201',
  teas: 'GET /api/v1/teas/ 200',
  badTeaCursor: 'GET /api/v1/teas/ 400',
  tea: 'GET /api/v1/teas/{id}/ 200',
  editTea: 'PATCH /api/v1/teas/{id}/ 200',
  archive: 'PATCH /api/v1/teas/{id}/ 200',
  archived: 'GET /api/v1/teas/ 200',
  save: 'POST /api/v1/tastings/ 201',
  replay: 'POST /api/v1/tastings/ 200',
  changedDraft: 'POST /api/v1/tastings/ 409',
  timeline: 'GET /api/v1/tastings/ 200',
  detail: 'GET /api/v1/tastings/{id}/ 200',
  correct: 'PATCH /api/v1/tastings/{id}/ 200',
  grant: 'GET /api/v1/tastings/{id}/share/ 200',
  issue: 'POST /api/v1/tastings/{id}/share/ 200',
  staleIssue: 'POST /api/v1/tastings/{id}/share/ 409',
  public: 'GET /api/v1/public/tastings/{token}/ 200',
  consent: 'PATCH /api/v1/tastings/{id}/share/ 200',
  staleConsent: 'PATCH /api/v1/tastings/{id}/share/ 409',
  publicWithNotes: 'GET /api/v1/public/tastings/{token}/ 200',
  revoke: 'DELETE /api/v1/tastings/{id}/share/ 200',
  staleRevoke: 'DELETE /api/v1/tastings/{id}/share/ 409',
  trash: 'POST /api/v1/tastings/{id}/trash/ 204',
  bin: 'GET /api/v1/trash/ 200',
  badBinCursor: 'GET /api/v1/trash/ 400',
  restore: 'POST /api/v1/tastings/{id}/restore/ 204',
  restored: 'GET /api/v1/tastings/{id}/ 200',
  discard: 'POST /api/v1/tastings/{id}/trash/ 204',
  badConfirmation: 'POST /api/v1/trash/empty/ 400',
  purge: 'POST /api/v1/trash/empty/ 204',
  emptyBin: 'GET /api/v1/trash/ 200',
  unavailableSession: 'GET /api/v1/session/ 503',
  missingCurrent: 'GET /api/v1/wheels/current/ 404',
  missingPinned: 'GET /api/v1/wheels/{id}/ 404',
  missingTea: 'GET /api/v1/teas/{id}/ 404',
  editMissingTea: 'PATCH /api/v1/teas/{id}/ 404',
  invalidTea: 'POST /api/v1/teas/ 400',
  invalidEdit: 'PATCH /api/v1/teas/{id}/ 400',
  archiveAgain: 'PATCH /api/v1/teas/{id}/ 200',
  ignoredCreate: 'POST /api/v1/teas/ 201',
  ignoredEdit: 'PATCH /api/v1/teas/{id}/ 200',
  invalidFilter: 'GET /api/v1/tastings/ 400',
  invalidSave: 'POST /api/v1/tastings/ 400',
  formSave: 'POST /api/v1/tastings/ 415',
  formConsent: 'PATCH /api/v1/tastings/{id}/share/ 415',
  formPurge: 'POST /api/v1/trash/empty/ 415',
  invalidCorrection: 'PATCH /api/v1/tastings/{id}/ 400',
  unavailable: 'GET /api/v1/public/tastings/{token}/ 404',
  invalidIssue: 'POST /api/v1/tastings/{id}/share/ 400',
  invalidConsent: 'PATCH /api/v1/tastings/{id}/share/ 400',
  invalidRevoke: 'DELETE /api/v1/tastings/{id}/share/ 400',
  unguardedIssue: 'POST /api/v1/tastings/{id}/share/ 428',
  unguardedConsent: 'PATCH /api/v1/tastings/{id}/share/ 428',
  unguardedRevoke: 'DELETE /api/v1/tastings/{id}/share/ 428',
  expiredIssue: 'POST /api/v1/tastings/{id}/share/ 412',
  expiredConsent: 'PATCH /api/v1/tastings/{id}/share/ 412',
  expiredRevoke: 'DELETE /api/v1/tastings/{id}/share/ 412',
  repeatedIssue: 'POST /api/v1/tastings/{id}/share/ 200',
  delayedIssue: 'POST /api/v1/tastings/{id}/share/ 412',
  afterRevocation: 'GET /api/v1/tastings/{id}/share/ 200',
  hiddenDetail: 'GET /api/v1/tastings/{id}/ 404',
  hiddenCorrection: 'PATCH /api/v1/tastings/{id}/ 404',
  hiddenRestore: 'POST /api/v1/tastings/{id}/restore/ 404',
  hiddenTrash: 'POST /api/v1/tastings/{id}/trash/ 404',
  hiddenGrant: 'GET /api/v1/tastings/{id}/share/ 404',
  hiddenIssue: 'POST /api/v1/tastings/{id}/share/ 404',
  hiddenConsent: 'PATCH /api/v1/tastings/{id}/share/ 404',
  hiddenRevoke: 'DELETE /api/v1/tastings/{id}/share/ 404',
  secondBin: 'GET /api/v1/trash/ 200',
  unpairedConfirmation: 'POST /api/v1/trash/empty/ 400',
  staleConfirmation: 'POST /api/v1/trash/empty/ 409',
  retainedEntry: 'GET /api/v1/trash/ 200',
  purgedReplay: 'POST /api/v1/tastings/ 200',
  purgedConflict: 'POST /api/v1/tastings/ 409',
  emptyHistory: 'GET /api/v1/tastings/ 200',
  inlineSave: 'POST /api/v1/tastings/ 201',
  inlineTrash: 'POST /api/v1/tastings/{id}/trash/ 204',
  inlineBin: 'GET /api/v1/trash/ 200',
  inlinePurge: 'POST /api/v1/trash/empty/ 204',
  inlineReplay: 'POST /api/v1/tastings/ 200',
  inlineTeas: 'GET /api/v1/teas/ 200',
  saveOwner: 'GET /api/v1/session/ 200',
  confirmOwner: 'GET /api/v1/session/ 200',
  guestLogout: 'POST /api/v1/logout/ 403',
  guestKinds: 'GET /api/v1/tea-types/ 403',
  guestTeas: 'GET /api/v1/teas/ 403',
  guestCreateTea: 'POST /api/v1/teas/ 403',
  guestTea: 'GET /api/v1/teas/{id}/ 403',
  guestEditTea: 'PATCH /api/v1/teas/{id}/ 403',
  guestTimeline: 'GET /api/v1/tastings/ 403',
  guestSave: 'POST /api/v1/tastings/ 403',
  guestDetail: 'GET /api/v1/tastings/{id}/ 403',
  guestCorrect: 'PATCH /api/v1/tastings/{id}/ 403',
  guestGrant: 'GET /api/v1/tastings/{id}/share/ 403',
  guestIssue: 'POST /api/v1/tastings/{id}/share/ 403',
  guestConsent: 'PATCH /api/v1/tastings/{id}/share/ 403',
  guestRevoke: 'DELETE /api/v1/tastings/{id}/share/ 403',
  guestTrash: 'POST /api/v1/tastings/{id}/trash/ 403',
  guestRestore: 'POST /api/v1/tastings/{id}/restore/ 403',
  guestBin: 'GET /api/v1/trash/ 403',
  guestPurge: 'POST /api/v1/trash/empty/ 403',
};

export function operationPath(path) {
  const match = /^\/api\/(v1|v2)\/(.+)$/.exec(path);

  if (!match) throw Error('Unsupported API version');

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
  ...resourceProbes(),
  vendorTeaHead: 'HEAD /api/v2/teas/{id}/ 200 ' + vendor,
  headV2Current: 'HEAD /api/v2/wheels/current/ 200',
  headV2Pinned: 'HEAD /api/v2/wheels/{id}/ 200',
  headV2Missing: 'HEAD /api/v2/wheels/{id}/ 404 application/problem+json',
  v2WheelOptions: 'OPTIONS /api/v2/wheels/current/ 200',
  v2WheelMethod: 'PUT /api/v2/wheels/{id}/ 405 application/problem+json',
  swagger: 'GET /api/v1/swagger/ 200 text/html',
  redoc: 'GET /api/v1/redoc/ 200 text/html',
  slash: 'GET /api/v1/session 301 text/html',
  headReady: 'HEAD /api/v1/ready/ 200',
  headOutage: 'HEAD /api/v1/ready/ 503',
  headGuest: 'HEAD /api/v1/session/ 200',
  headMember: 'HEAD /api/v1/session/ 200',
  headUnavailable: 'HEAD /api/v1/session/ 503',
  headCurrent: 'HEAD /api/v1/wheels/current/ 200',
  headMissingCurrent: 'HEAD /api/v1/wheels/current/ 404',
  headPinned: 'HEAD /api/v1/wheels/{id}/ 200',
  headMissingPinned: 'HEAD /api/v1/wheels/{id}/ 404',
  headGrant: 'HEAD /api/v1/tastings/{id}/share/ 200',
  headPublic: 'HEAD /api/v1/public/tastings/{token}/ 200',
  teaOptions: 'OPTIONS /api/v1/teas/{id}/ 200',
  tastingOptions: 'OPTIONS /api/v1/tastings/{id}/ 200',
  grantOptions: 'OPTIONS /api/v1/tastings/{id}/share/ 200',
  sessionOptions: 'OPTIONS /api/v1/session/ 200',
  unsupported: 'PUT /api/v1/teas/{id}/ 405',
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
