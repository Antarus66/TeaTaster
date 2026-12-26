import { problemExample } from '#verification/openapi/cases/problems.mjs';

// Reviewed product examples. Keep these independent from the schema and the generation pass.
const uuid = 'eccf929a-094f-4fb9-84d9-58c0ef71e8a4';
const date = '2026-08-15T14:00:00Z';
const tea = { id: 4, name: 'Spring', type: 2, type_name: 'Green', archived_at: null };
const summary = { id: 7, tea, started_at: date, tracking: true, rating: null };
const choice = { id: uuid, en: 'Tea', ua: 'Чай', cs: 'Čaj' };
const wheel = {
  id: 1,
  revision: 2,
  published: date,
  root: { children: [{ ...choice, kind: 'leaf', color: '' }], color: '#765432' },
};
const groups = [{ number: 1, picks: [uuid], intensities: { [uuid]: 3 }, volume: 95.5 }];
const result = { ...summary, saved_at: date, groups, wheel };
const publicResult = {
  started_at: date,
  tracking: true,
  tea: { name: tea.name, type_name: tea.type_name },
  groups,
  wheel: { revision: 2, root: wheel.root },
};
const guest = { user: null, csrf: 'test' };
const member = { csrf: 'test', user: { id: uuid, name: 'Tester', image: null, role: 'member' } };
const receipt = { id: 7, draft_id: uuid };
const link = { path: '/shared/synthetic', include_notes: false, revision: uuid };
const empty = { results: [], next: null };
const cursorError = { detail: 'Invalid cursor' };
const history = {
  aromas: [choice],
  total: 1,
  results: [{ ...summary, choices: [{ ...choice, color: '#765432' }] }],
};

function example(method, route, status, valid, invalid) {
  return {
    method,
    path: '/api/v1/' + route,
    status: String(status),
    media: 'application/json',
    valid,
    invalid,
  };
}

function noBody(method, route, status) {
  return { method, path: '/api/v1/' + route, status: String(status), media: null };
}

// The expected error matrix is independent of the schema and live runner.
const grant = 'tastings/{id}/share/';
const privateReads = [
  'tea-types/',
  'teas/',
  'teas/{id}/',
  'tastings/',
  'tastings/{id}/',
  grant,
  'trash/',
];
const privatePosts = [
  'logout/',
  'teas/',
  'tastings/',
  'trash/empty/',
  'tastings/{id}/restore/',
  'tastings/{id}/trash/',
  grant,
];
const patches = ['teas/{id}/', 'tastings/{id}/', grant];
const detail = (method, path, status) =>
  example(method, path, status, [{ detail: 'Rejected' }], [{ detail: 1 }, {}]);
const validation = (method, path) =>
  example(
    method,
    path,
    400,
    [{ field: ['Invalid'] }, ['Invalid'], { groups: [{ 0: ['Invalid'] }] }],
    [{ field: 42 }, [], {}, null],
  );
const errors = [
  detail('GET', 'session/', 503),
  ...privateReads.map((path) => detail('GET', path, 403)),
  ...privatePosts.map((path) => detail('POST', path, 403)),
  ...patches.map((path) => detail('PATCH', path, 403)),
  detail('DELETE', grant, 403),
  ...[
    'wheels/current/',
    'wheels/{id}/',
    'public/tastings/{token}/',
    'teas/{id}/',
    'tastings/{id}/',
    grant,
  ].map((path) => detail('GET', path, 404)),
  ...['tastings/{id}/trash/', 'tastings/{id}/restore/', grant].map((path) =>
    detail('POST', path, 404),
  ),
  ...patches.map((path) => detail('PATCH', path, 404)),
  detail('DELETE', grant, 404),
  validation('GET', 'tastings/'),
  validation('POST', 'tastings/'),
  validation('POST', 'teas/'),
  ...patches.map((path) => validation('PATCH', path)),
  example(
    'POST',
    'trash/empty/',
    400,
    [{ ids: ['Required'] }, { entry_versions: ['Invalid'] }, { ids: { 0: ['Invalid'] } }],
    [{ ids: [42] }, { entry_versions: 3 }, null, {}],
  ),
  detail('POST', 'tastings/', 409),
  detail('POST', 'tastings/', 415),
  detail('POST', 'trash/empty/', 415),
  detail('PATCH', grant, 415),
  detail('POST', 'trash/empty/', 409),
  ...['POST', 'DELETE'].map((method) => detail(method, grant, 400)),
  ...['POST', 'PATCH', 'DELETE'].flatMap((method) =>
    [409, 412, 428].map((status) => detail(method, grant, status)),
  ),
];

const legacy = [
  ...errors,
  noBody('POST', 'logout/', 204),
  noBody('POST', 'tastings/{id}/restore/', 204),
  noBody('POST', 'tastings/{id}/trash/', 204),
  noBody('POST', 'trash/empty/', 204),
  example('GET', 'ready/', 200, [{ ready: true }], [{ ready: 'yes' }]),
  example('GET', 'ready/', 503, [{ ready: false }], [{}]),
  example(
    'GET',
    'session/',
    200,
    [guest, member],
    [
      { csrf: 'test' },
      { user: null },
      { ...guest, user: 'guest' },
      { ...guest, user: {} },
      { ...member, user: { ...member.user, id: 'invalid' } },
      { ...member, user: { ...member.user, role: 'owner' } },
    ],
  ),
  example(
    'GET',
    'tea-types/',
    200,
    [[], [{ id: 2, name: 'Green' }]],
    [[{ id: 2 }], { results: [] }],
  ),
  example(
    'GET',
    'teas/',
    200,
    [empty, { results: [tea], next: 'next' }],
    [
      { results: [{ ...tea, type: 'bad' }], next: null },
      { ...empty, next: 2 },
      { results: Array(101).fill(tea), next: null },
    ],
  ),
  example(
    'GET',
    'trash/',
    200,
    [empty, { results: [{ ...summary, entry_version: uuid }], next: null }],
    [
      { results: [summary], next: null },
      { results: [{ ...summary, entry_version: 7 }], next: null },
      { results: [{ ...summary, entry_version: uuid, tracking: 1 }], next: null },
      { results: [] },
    ],
  ),
  ...['teas/', 'trash/'].map((path) => example('GET', path, 400, [cursorError], [{ detail: 1 }])),

  example('POST', 'teas/', 201, [tea], [{ ...tea, id: '4' }]),
  example('GET', 'teas/{id}/', 200, [tea], [{ ...tea, year: 10000 }]),
  example(
    'PATCH',
    'teas/{id}/',
    200,
    [{ ...tea, archived_at: date }],
    [{ ...tea, archived_at: 'invalid' }],
  ),
  example(
    'GET',
    'tastings/',
    200,
    [history, { aromas: [], results: [], total: 0 }],
    [
      { ...history, total: '1' },
      { ...history, aromas: [{ ...choice, id: 'invalid' }] },
      ...['en', 'ua', 'cs'].flatMap((language) => {
        const invalid = { ...choice, [language]: 42 };
        return [
          { ...history, aromas: [invalid] },
          { ...history, results: [{ ...summary, choices: [{ ...invalid, color: '#765432' }] }] },
        ];
      }),
    ],
  ),
  ...[200, 201].map((status) =>
    example(
      'POST',
      'tastings/',
      status,
      [receipt],
      [
        { ...receipt, id: '7' },
        { ...receipt, draft_id: 'invalid' },
      ],
    ),
  ),
  ...['GET', 'PATCH'].map((method) =>
    example(
      method,
      'tastings/{id}/',
      200,
      [result],
      [
        { ...result, groups: [{ ...groups[0], intensities: { [uuid]: 6 } }] },
        { ...result, groups: [{ picks: ['invalid'] }] },
        { ...result, wheel: { ...wheel, root: 7 } },
        { ...result, groups: [{ ...groups[0], volume: '95' }] },
        { ...result, groups: [{ ...groups[0], number: 0 }] },
      ],
    ),
  ),
  ...['GET', 'POST', 'PATCH', 'DELETE'].map((method) =>
    example(
      method,
      'tastings/{id}/share/',
      200,
      [method === 'DELETE' ? { ...link, path: null } : link],
      [
        { ...link, include_notes: 0 },
        { ...link, revision: 'invalid' },
      ],
    ),
  ),

  example(
    'GET',
    'public/tastings/{token}/',
    200,
    [publicResult, { ...publicResult, notes: null }],
    [
      { ...publicResult, wheel: {} },
      { ...publicResult, wheel: { ...publicResult.wheel, root: 7 } },
      { ...publicResult, id: 7 },
      { ...publicResult, notes: false },
    ],
  ),
  ...['wheels/current/', 'wheels/{id}/'].map((path) =>
    example(
      'GET',
      path,
      200,
      [wheel],
      [
        { ...wheel, published: 'invalid' },
        { ...wheel, revision: -1 },
        { ...wheel, root: 7 },
        { ...wheel, root: { color: '', children: [{ ...wheel.root.children[0], en: 42 }] } },
        { id: 1, published: date, root: wheel.root },
        { id: 1, published: date },
      ],
    ),
  ),
];

const versionedWheels = legacy
  .filter((row) => row.path.startsWith('/api/v1/wheels/') && row.status === '200')
  .flatMap((read) => {
    const path = read.path.replace('/v1/', '/v2/');
    return [
      { ...read, path },
      problemExample('GET', path, 404, 'not-found', 'Not Found'),
      problemExample('GET', path, 406, 'not-acceptable', 'Not Acceptable'),
    ];
  });

export const examples = [...legacy, ...versionedWheels];
