import { problemExample } from '#verification/openapi/cases/problems.mjs';

const state = 'tastings/{id}/state/';
const sharing = 'tastings/{id}/sharing/';
const protectedEdit = [400, 403, 404, 412, 415, 428];
const ownerRead = [403, 404];
const page = [400, 403];

// Each operation also supports a negotiation failure. Keep the two wheel
// reads and these product cases independent of the served document and live plan.
const operations = [
  ['GET', 'account/', [200], [403, 503]],
  ['GET', 'account/export/', [200], [403, 503]],
  ['DELETE', 'account/', [204], [400, 403, 415, 503]],
  ['GET', 'account/terms/', [200], [403]],
  ['POST', 'account/terms/', [200], [400, 403, 409, 415]],
  ['POST', 'account/terms/dismissals/', [204], [400, 403, 409, 415]],
  ['GET', 'membership/', [200], [403, 503]],
  ['GET', 'admin/memberships/matrix/', [200], [403]],
  ['PATCH', 'admin/memberships/matrix/', [200], [400, 403, 412, 428]],
  ['GET', 'session/', [200], [503]],
  ['DELETE', 'session/', [204], [400, 403]],
  ['GET', 'tea-types/', [200], [403]],
  ['GET', 'teas/', [200], page, '/cursor'],
  ['POST', 'teas/', [201], [400, 403, 415], '/name'],
  ['GET', 'teas/{id}/', [200], ownerRead],
  ['PATCH', 'teas/{id}/', [200], protectedEdit, '/year'],
  ['GET', 'tastings/', [200], page, '/rating'],
  ['POST', 'tastings/', [200, 201], [400, 403, 409, 415], '/draft_id'],
  ['GET', 'tastings/{id}/', [200], ownerRead],
  ['PATCH', 'tastings/{id}/', [200], protectedEdit, '/rating'],
  ['GET', state, [200], ownerRead],
  ['PATCH', state, [200], protectedEdit, '/state'],
  ['GET', sharing, [200], ownerRead],
  ['PATCH', sharing, [200], [...protectedEdit, 409], '/include_notes'],
  ['GET', 'public/tastings/{token}/', [200], [404]],
  ['GET', 'trash/', [200], page, '/cursor'],
  ['POST', 'trash/purges/', [204], [400, 403, 409, 415], '/entry_versions'],
];

const active = { state: 'active' };
const lifecycle = {
  valid: [active, { state: 'trashed' }],
  invalid: [{}, { state: 'deleted' }, { state: false }, { ...active, entry_version: 'unexpected' }],
  invalidPaths: ['/state', '/state', '/state', '/entry_version'],
};

const disabled = { enabled: false, include_notes: false, path: null };
const enabled = { enabled: true, include_notes: false, path: '/share/synthetic' };
const grant = {
  valid: [disabled, enabled, { ...enabled, include_notes: true }],
  invalid: [
    { enabled: true, include_notes: false },
    { enabled: false, path: null },
    { include_notes: false, path: null },
    { ...disabled, enabled: 'false' },
    { ...enabled, include_notes: 'true' },
    { ...enabled, path: 1 },
    { ...enabled, revision: 'eccf929a-094f-4fb9-84d9-58c0ef71e8a4' },
  ],
  invalidPaths: [
    '/path',
    '/include_notes',
    '/enabled',
    '/enabled',
    '/include_notes',
    '/path',
    '/revision',
  ],
};

function successBody(common, method, route, status) {
  if (route === state) return lifecycle;

  if (route === sharing) return grant;

  // Resolve the reviewed example for this operation and status.
  const source = common.find(
    (row) => row.method === method && row.path === '/api/v2/' + route && row.status === status,
  );

  if (!source) throw Error('Missing product example for ' + method + ' ' + route + ' ' + status);

  const { valid, invalid, invalidPaths } = source;
  return { valid, invalid, invalidPaths };
}

export function resourceCases(common) {
  return operations.flatMap(([method, route, statuses, errors, pointer]) => {
    const path = '/api/v2/' + route;
    const successes = statuses.map((code) => {
      const status = String(code);

      if (code === 204) return { method, path, status, media: null };

      const body = successBody(common, method, route, status);
      return { method, path, status, media: 'application/json', ...body };
    });
    const failures = [...errors, 406].map((code) => problemExample(method, path, code, pointer));
    return [...successes, ...failures];
  });
}
