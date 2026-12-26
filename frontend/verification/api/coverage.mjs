// Reviewed behaviors are independent of generation. Two cases can share the same validator.
const cases = {
  ready: 'GET ready/ 200',
  outage: 'GET ready/ 503',
  guest: 'GET session/ 200',
  member: 'GET session/ 200',
  logout: 'POST logout/ 204',
  loggedOut: 'GET session/ 200',
  current: 'GET wheels/current/ 200',
  pinned: 'GET wheels/{id}/ 200',
  kinds: 'GET tea-types/ 200',
  emptyTeas: 'GET teas/ 200',
  createTea: 'POST teas/ 201',
  teas: 'GET teas/ 200',
  badTeaCursor: 'GET teas/ 400',
  tea: 'GET teas/{id}/ 200',
  editTea: 'PATCH teas/{id}/ 200',
  archive: 'PATCH teas/{id}/ 200',
  archived: 'GET teas/ 200',
  save: 'POST tastings/ 201',
  replay: 'POST tastings/ 200',
  changedDraft: 'POST tastings/ 409',
  timeline: 'GET tastings/ 200',
  detail: 'GET tastings/{id}/ 200',
  correct: 'PATCH tastings/{id}/ 200',
  grant: 'GET tastings/{id}/share/ 200',
  issue: 'POST tastings/{id}/share/ 200',
  staleIssue: 'POST tastings/{id}/share/ 409',
  public: 'GET public/tastings/{token}/ 200',
  consent: 'PATCH tastings/{id}/share/ 200',
  staleConsent: 'PATCH tastings/{id}/share/ 409',
  publicWithNotes: 'GET public/tastings/{token}/ 200',
  revoke: 'DELETE tastings/{id}/share/ 200',
  staleRevoke: 'DELETE tastings/{id}/share/ 409',
  trash: 'POST tastings/{id}/trash/ 204',
  bin: 'GET trash/ 200',
  badBinCursor: 'GET trash/ 400',
  restore: 'POST tastings/{id}/restore/ 204',
  restored: 'GET tastings/{id}/ 200',
  discard: 'POST tastings/{id}/trash/ 204',
  badConfirmation: 'POST trash/empty/ 400',
  purge: 'POST trash/empty/ 204',
  emptyBin: 'GET trash/ 200',
  unavailableSession: 'GET session/ 503',
  missingCurrent: 'GET wheels/current/ 404',
  missingPinned: 'GET wheels/{id}/ 404',
  missingTea: 'GET teas/{id}/ 404',
  editMissingTea: 'PATCH teas/{id}/ 404',
  invalidTea: 'POST teas/ 400',
  invalidEdit: 'PATCH teas/{id}/ 400',
  archiveAgain: 'PATCH teas/{id}/ 200',
  ignoredCreate: 'POST teas/ 201',
  ignoredEdit: 'PATCH teas/{id}/ 200',
  invalidFilter: 'GET tastings/ 400',
  invalidSave: 'POST tastings/ 400',
  formSave: 'POST tastings/ 415',
  formConsent: 'PATCH tastings/{id}/share/ 415',
  formPurge: 'POST trash/empty/ 415',
  invalidCorrection: 'PATCH tastings/{id}/ 400',
  unavailable: 'GET public/tastings/{token}/ 404',
  invalidIssue: 'POST tastings/{id}/share/ 400',
  invalidConsent: 'PATCH tastings/{id}/share/ 400',
  invalidRevoke: 'DELETE tastings/{id}/share/ 400',
  unguardedIssue: 'POST tastings/{id}/share/ 428',
  unguardedConsent: 'PATCH tastings/{id}/share/ 428',
  unguardedRevoke: 'DELETE tastings/{id}/share/ 428',
  expiredIssue: 'POST tastings/{id}/share/ 412',
  expiredConsent: 'PATCH tastings/{id}/share/ 412',
  expiredRevoke: 'DELETE tastings/{id}/share/ 412',
  repeatedIssue: 'POST tastings/{id}/share/ 200',
  delayedIssue: 'POST tastings/{id}/share/ 412',
  afterRevocation: 'GET tastings/{id}/share/ 200',
  hiddenDetail: 'GET tastings/{id}/ 404',
  hiddenCorrection: 'PATCH tastings/{id}/ 404',
  hiddenRestore: 'POST tastings/{id}/restore/ 404',
  hiddenTrash: 'POST tastings/{id}/trash/ 404',
  hiddenGrant: 'GET tastings/{id}/share/ 404',
  hiddenIssue: 'POST tastings/{id}/share/ 404',
  hiddenConsent: 'PATCH tastings/{id}/share/ 404',
  hiddenRevoke: 'DELETE tastings/{id}/share/ 404',
  secondBin: 'GET trash/ 200',
  unpairedConfirmation: 'POST trash/empty/ 400',
  staleConfirmation: 'POST trash/empty/ 409',
  retainedEntry: 'GET trash/ 200',
  purgedReplay: 'POST tastings/ 200',
  purgedConflict: 'POST tastings/ 409',
  emptyHistory: 'GET tastings/ 200',
  inlineSave: 'POST tastings/ 201',
  inlineTrash: 'POST tastings/{id}/trash/ 204',
  inlineBin: 'GET trash/ 200',
  inlinePurge: 'POST trash/empty/ 204',
  inlineReplay: 'POST tastings/ 200',
  inlineTeas: 'GET teas/ 200',
  saveOwner: 'GET session/ 200',
  confirmOwner: 'GET session/ 200',
  guestLogout: 'POST logout/ 403',
  guestKinds: 'GET tea-types/ 403',
  guestTeas: 'GET teas/ 403',
  guestCreateTea: 'POST teas/ 403',
  guestTea: 'GET teas/{id}/ 403',
  guestEditTea: 'PATCH teas/{id}/ 403',
  guestTimeline: 'GET tastings/ 403',
  guestSave: 'POST tastings/ 403',
  guestDetail: 'GET tastings/{id}/ 403',
  guestCorrect: 'PATCH tastings/{id}/ 403',
  guestGrant: 'GET tastings/{id}/share/ 403',
  guestIssue: 'POST tastings/{id}/share/ 403',
  guestConsent: 'PATCH tastings/{id}/share/ 403',
  guestRevoke: 'DELETE tastings/{id}/share/ 403',
  guestTrash: 'POST tastings/{id}/trash/ 403',
  guestRestore: 'POST tastings/{id}/restore/ 403',
  guestBin: 'GET trash/ 403',
  guestPurge: 'POST trash/empty/ 403',
};

const contracts = Object.entries(cases).map(([name, description]) => {
  const [method, route, code] = description.split(' ');
  return {
    name,
    method,
    path: '/api/v1/' + route,
    status: Number(code),
    media: code === '204' ? null : 'application/json',
    outcome: code === '204' ? 'empty' : 'valid',
  };
});

// These are HTTP protocol checks outside the generated JSON operations.
const probes = {
  swagger: 'GET swagger/ 200 text/html',
  redoc: 'GET redoc/ 200 text/html',
  slash: 'GET session 301 text/html',
  headReady: 'HEAD ready/ 200',
  headOutage: 'HEAD ready/ 503',
  headGuest: 'HEAD session/ 200',
  headMember: 'HEAD session/ 200',
  headUnavailable: 'HEAD session/ 503',
  headCurrent: 'HEAD wheels/current/ 200',
  headMissingCurrent: 'HEAD wheels/current/ 404',
  headPinned: 'HEAD wheels/{id}/ 200',
  headMissingPinned: 'HEAD wheels/{id}/ 404',
  headGrant: 'HEAD tastings/{id}/share/ 200',
  headPublic: 'HEAD public/tastings/{token}/ 200',
  teaOptions: 'OPTIONS teas/{id}/ 200',
  tastingOptions: 'OPTIONS tastings/{id}/ 200',
  grantOptions: 'OPTIONS tastings/{id}/share/ 200',
  sessionOptions: 'OPTIONS session/ 200',
  unsupported: 'PUT teas/{id}/ 405',
};

export const plan = [
  ...contracts,
  ...Object.entries(probes).map(([name, description]) => {
    const [method, route, code, media = 'application/json'] = description.split(' ');
    return {
      name,
      method,
      path: '/api/v1/' + route,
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
