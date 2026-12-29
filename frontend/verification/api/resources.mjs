// Reviewed independently of the schema. Each tuple names one explicit method.
// Reuse this map for negative requests that require no caller-owned body.
export const resources = {
  session: ['GET', 'session/'],
  leave: ['DELETE', 'session/'],
  types: ['GET', 'tea-types/'],
  teas: ['GET', 'teas/'],
  create: ['POST', 'teas/'],
  tea: ['GET', 'teas/{id}/'],
  edit: ['PATCH', 'teas/{id}/'],
  timeline: ['GET', 'tastings/'],
  save: ['POST', 'tastings/'],
  detail: ['GET', 'tastings/{id}/'],
  correct: ['PATCH', 'tastings/{id}/'],
  state: ['GET', 'tastings/{id}/state/'],
  move: ['PATCH', 'tastings/{id}/state/'],
  grant: ['GET', 'tastings/{id}/sharing/'],
  change: ['PATCH', 'tastings/{id}/sharing/'],
  public: ['GET', 'public/tastings/{token}/'],
  trash: ['GET', 'trash/'],
  purge: ['POST', 'trash/purges/'],
};

// Read exact protocol metadata independently from the OpenAPI body checks.
export function resourceProbes() {
  const cases = {};

  for (const [key, [method, path]] of Object.entries(resources)) {
    if (method !== 'GET' && key !== 'purge') continue;

    const target = '/api/v2/' + path;
    cases['resource-' + key + '-methods'] = 'OPTIONS ' + target + ' 200';
    cases['resource-' + key + '-unsupported'] = 'PUT ' + target + ' 405 application/problem+json';

    if (method === 'GET') cases['resource-' + key + '-head'] = 'HEAD ' + target + ' 200';
  }

  return cases;
}

export const errors = {
  cloudFamily: [400, ['save']],
  cloudGroup: [400, ['save']],
  cloudForeign: [400, ['save']],
  cloudConflict: [409, ['save']],
  cloudOther: [404, ['detail']],
  cloudRevoked: [404, ['public']],
  family: [400, ['save']],
  subgroup: [400, ['save']],
  premiumEdition: [400, ['save']],
  foreignChoice: [400, ['save']],
  unpublishedCanonical: [400, ['save']],
  privateReview: [403, ['detail']],
  legacy: [400, ['change']],
  legacyOnly: [400, ['change']],
  earlier: [412, ['correct', 'move', 'edit', 'change']],
  revoked: [404, ['public']],
  csrf: [403, ['leave']],
  format: [406, Object.keys(resources)],
  guest: [403, Object.keys(resources).filter((key) => !['session', 'public'].includes(key))],
  missing: [
    404,
    ['tea', 'edit', 'detail', 'correct', 'state', 'move', 'grant', 'change', 'public'],
  ],
  required: [428, ['edit', 'correct', 'move', 'change']],
  stale: [412, ['edit', 'correct', 'move', 'change']],
  form: [415, ['create', 'edit', 'save', 'correct', 'move', 'change', 'purge']],
  invalid: [
    400,
    [
      'leave',
      'teas',
      'create',
      'edit',
      'timeline',
      'save',
      'correct',
      'move',
      'change',
      'trash',
      'purge',
    ],
  ],
  conflict: [409, ['save', 'change', 'purge']],
  unavailable: [503, ['session']],
};

function tuple(key, status) {
  const [method, path] = resources[key];
  const media = status >= 400 ? ' application/problem+json' : '';
  return method + ' /api/v2/' + path + ' ' + status + media;
}

const successes = {
  session: [
    'Guest',
    'Member',
    'AfterDenial',
    'Reconnect',
    'CloudGuest',
    'OtherMember',
    'OtherGuest',
    'CloudReturn',
    'Granted',
    'Revoked',
    'Admin',
  ],
  leave: ['Logout', 'CloudLeave', 'OtherLeave'],
  types: ['Types'],
  teas: ['Page', 'Next', 'Archived', 'Options'],
  create: ['Created', 'IgnoredCreate'],
  tea: ['Detail'],
  edit: ['Updated', 'Archive', 'IgnoredEdit'],
  timeline: ['Timeline'],
  save: [
    'Created',
    'Replay',
    'Purged',
    'OriginalCreated',
    'OriginalReplay',
    'CloudCreated',
    'CloudReplay',
    'CloudLooseCreated',
    'CloudLooseReplay',
  ],
  detail: ['Review', 'OriginalReview', 'CloudReview', 'CloudLooseReview', 'CloudHidden'],
  correct: ['Corrected'],
  state: ['Active'],
  move: ['Trashed', 'Repeat', 'Restored', 'Again'],
  grant: ['Private', 'AfterDenial', 'Disabled', 'CloudPrivate'],
  change: ['Issued', 'Consent', 'Revoked', 'CloudOn', 'CloudOff'],
  public: ['Visitor', 'WithNotes', 'SignedIn', 'CloudVisitor', 'CloudPinned'],
  trash: ['Page', 'Replaced', 'Retained'],
  purge: ['Confirmed'],
};

export function resourceCases() {
  const cases = {};

  for (const [key, variants] of Object.entries(successes)) {
    for (const variant of variants) {
      const code =
        ['create', 'save'].includes(key) &&
        [
          'Created',
          'OriginalCreated',
          'CloudCreated',
          'CloudLooseCreated',
          'IgnoredCreate',
        ].includes(variant)
          ? 201
          : ['leave', 'purge'].includes(key)
            ? 204
            : 200;
      cases['resource-' + key + '-' + variant] = tuple(key, code);
    }
  }

  for (const [reason, [code, keys]] of Object.entries(errors)) {
    for (const key of keys) cases['resource-' + key + '-' + reason] = tuple(key, code);
  }

  return cases;
}
