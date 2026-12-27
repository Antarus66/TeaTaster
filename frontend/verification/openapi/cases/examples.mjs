import { problemExample } from '#verification/openapi/cases/problems.mjs';
import { resourceCases } from '#verification/openapi/cases/resources.mjs';
import { vendorCases } from '#verification/openapi/cases/vendor.mjs';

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
const guest = {
  user: null,
  csrf: 'test',
  feature_flags: { tea_taster_probe: false, tasting_styles: false },
};
const account = { id: uuid, name: 'Tester', image: null, role: 'member' };
const member = { csrf: 'test', user: { ...account, premium_styles: false } };
const receipt = { id: 7, draft_id: uuid };
const empty = { results: [], next: null };
const history = {
  aromas: [choice],
  total: 1,
  results: [{ ...summary, choices: [{ ...choice, color: '#765432' }] }],
};

function example(method, route, status, valid, invalid, invalidPaths) {
  return {
    method,
    path: route === 'ready/' ? '/api/v1/ready/' : '/api/v2/' + route,
    status: String(status),
    media: 'application/json',
    valid,
    invalid,
    invalidPaths,
  };
}

const readiness = [200, 503].map((status) =>
  example(
    'GET',
    'ready/',
    status,
    [{ ready: status === 200 }],
    [{ ready: 'yes' }, {}],
    ['/ready', '/ready'],
  ),
);
const successes = [
  example(
    'GET',
    'session/',
    200,
    [
      guest,
      { ...member, feature_flags: { tea_taster_probe: true } },
      { ...member, feature_flags: { tea_taster_probe: false, tasting_styles: true } },
      { ...member, user: { ...account, premium_styles: true } },
    ],
    [
      { csrf: 'test' },
      { user: null },
      { ...guest, user: 'guest' },
      { ...guest, user: {} },
      { ...member, user: { ...member.user, id: 'invalid' } },
      { ...member, user: { ...member.user, role: 'owner' } },
      { ...member, user: account },
      { ...member, user: { ...account, premium_styles: null } },
      { ...member, user: { ...account, premium_styles: 'true' } },
      { ...guest, feature_flags: null },
      { ...guest, feature_flags: {} },
      { ...guest, feature_flags: { tea_taster_probe: 'true' } },
      { ...member, feature_flags: { tea_taster_probe: 1 } },
      { ...member, feature_flags: { tea_taster_probe: null } },
      { ...guest, feature_flags: { tea_taster_probe: true, tasting_styles: 'false' } },
      { ...member, feature_flags: { tea_taster_probe: false, tasting_styles: 1 } },
      { ...member, feature_flags: { tea_taster_probe: true, tasting_styles: null } },
    ],
    [
      '/user',
      '/csrf',
      '/user',
      '/user/id',
      '/user/id',
      '/user/role',
      '/user/premium_styles',
      '/user/premium_styles',
      '/user/premium_styles',
      '/feature_flags',
      '/feature_flags/tea_taster_probe',
      '/feature_flags/tea_taster_probe',
      '/feature_flags/tea_taster_probe',
      '/feature_flags/tea_taster_probe',
      '/feature_flags/tasting_styles',
      '/feature_flags/tasting_styles',
      '/feature_flags/tasting_styles',
    ],
  ),
  example(
    'GET',
    'tea-types/',
    200,
    [[], [{ id: 2, name: 'Green' }]],
    [[{ id: 2 }], { results: [] }],
    ['/0/name', ''],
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
    ['/results/0/type', '/next', '/results'],
  ),
  example(
    'GET',
    'trash/',
    200,
    [empty, { results: [{ ...summary, entry_version: uuid }], next: null }],
    [
      { results: [summary], next: null },
      { results: [{ ...summary, entry_version: 7 }], next: null },
      { results: [{ ...summary, entry_version: 'invalid' }], next: null },
      { results: [{ ...summary, entry_version: uuid, tracking: 1 }], next: null },
      { results: [] },
    ],
    [
      '/results/0/entry_version',
      '/results/0/entry_version',
      '/results/0/entry_version',
      '/results/0/tracking',
      '/next',
    ],
  ),

  example('POST', 'teas/', 201, [tea], [{ ...tea, id: '4' }], ['/id']),
  example('GET', 'teas/{id}/', 200, [tea], [{ ...tea, year: 10000 }], ['/year']),
  example(
    'PATCH',
    'teas/{id}/',
    200,
    [{ ...tea, archived_at: date }],
    [{ ...tea, archived_at: 'invalid' }],
    ['/archived_at'],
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
    [
      '/total',
      '/aromas/0/id',
      ...['en', 'ua', 'cs'].flatMap((language) => [
        '/aromas/0/' + language,
        '/results/0/choices/0/' + language,
      ]),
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
      ['/id', '/draft_id'],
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
      [
        '/groups/0/intensities/' + uuid,
        '/groups/0/picks/0',
        '/wheel/root',
        '/groups/0/volume',
        '/groups/0/number',
      ],
    ),
  ),
  example(
    'GET',
    'public/tastings/{token}/',
    200,
    [
      publicResult,
      { ...publicResult, notes: null },
      { ...publicResult, notes: 'Shared with consent' },
    ],
    [
      { ...publicResult, wheel: {} },
      { ...publicResult, wheel: { ...publicResult.wheel, root: 7 } },
      { ...publicResult, id: 7 },
      { ...publicResult, tea: { ...publicResult.tea, id: 4 } },
      { ...publicResult, wheel: { ...publicResult.wheel, id: 1 } },
      { ...publicResult, sharing: { enabled: true } },
      { ...publicResult, token: 'synthetic' },
      { ...publicResult, notes: false },
    ],
    [
      '/wheel/revision',
      '/wheel/root',
      '/id',
      '/tea/id',
      '/wheel/id',
      '/sharing',
      '/token',
      '/notes',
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
      ['/published', '/revision', '/root', '/root/children/0/en', '/revision', '/revision'],
    ),
  ),
];

export function resourceExamples() {
  const wheels = successes
    .filter((row) => row.path.startsWith('/api/v2/wheels/'))
    .flatMap((read) => [
      read,
      problemExample('GET', read.path, 404),
      problemExample('GET', read.path, 406),
    ]);
  return [...wheels, ...resourceCases(successes)];
}
const resources = resourceExamples();
export const examples = [...readiness, ...resources, ...vendorCases(resources)];
