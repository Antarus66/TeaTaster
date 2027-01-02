import { invitationAdminCases } from '#verification/openapi/cases/invitations/admin.mjs';
import { invitationCases } from '#verification/openapi/cases/invitations/examples.mjs';
import { membershipExamples } from '#verification/openapi/cases/membership/examples.mjs';
import { passwordOperations } from '#verification/api/password/cases.mjs';
import { problemExample } from '#verification/openapi/cases/problems.mjs';
import { resourceCases } from '#verification/openapi/cases/resources.mjs';
import { vendorCases } from '#verification/openapi/cases/vendor.mjs';

// Reviewed product examples. Keep these independent from the schema and the generation pass.
const uuid = 'eccf929a-094f-4fb9-84d9-58c0ef71e8a4';
const date = '2026-08-15T14:00:00Z';
const tea = { id: 4, name: 'Spring', type: 2, type_name: 'Green', archived_at: null };
const summary = { id: 7, tea, started_at: date, tracking: true, rating: null };
const choice = { id: uuid, en: 'Tea', ua: 'Чай', cs: 'Čaj' };
const edition = { key: 'room', name: 'Tea Room', style: 'classic', artwork_version: 1 };
const wheel = {
  edition,
  id: 1,
  revision: 2,
  published: date,
  root: { children: [{ ...choice, kind: 'leaf', color: '' }], color: '#765432' },
};
const cloud = {
  ...wheel,
  id: 6,
  revision: 4,
  root: {
    color: '#765432',
    children: [
      {
        id: '39fb2dee-2f2c-4214-94dc-f46187824f19',
        kind: 'category',
        color: '#ddb16d',
        family_key: 'flowing-family-3',
        en: 'Fresh fruit',
        ua: 'Фрукти',
        cs: 'Ovoce',
        children: [
          {
            id: '7cf21d51-80f3-4f4f-9777-392c2e07d8c6',
            kind: 'category',
            color: '#d8bc5c',
            en: 'Citrus',
            ua: 'Цитруси',
            cs: 'Citrusy',
            children: [
              { id: uuid, kind: 'leaf', color: '#d8bc5c', en: 'Lemon', ua: 'Лимон', cs: 'Citron' },
            ],
          },
        ],
      },
    ],
  },
  edition: {
    key: 'cloudy-mountains',
    style: 'cloudy-mountains',
    name: 'Cloudy Mountains',
    artwork_version: 1,
  },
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
  feature_flags: { tea_taster_probe: false, tasting_styles: false, premium_wheels: false },
};
const sessionUser = {
  id: uuid,
  name: 'Tester',
  image: null,
  role: 'member',
  membership: { key: 'free', name: 'Free', benefits: [], ends_at: null, fallback: null },
};
const member = { csrf: 'test', user: { ...sessionUser, premium_styles: false } };
const receipt = { id: 7, draft_id: uuid };
const reviewed = { kind: 'terms', locale: 'en', version: '1.0.0', digest: '3'.repeat(64) };
const terms = {
  state: 'current',
  version: reviewed.version,
  documents: [{ ...reviewed, language: 'en', path: '/terms?version=1.0.0' }],
  receipt: { ...reviewed, accepted_at: date },
};
const empty = { results: [], next: null };
const level = { number: 1, picks: [uuid], intensities: { [uuid]: 3 } };
const profile = {
  publication_id: 1,
  groups: [level, { number: 3, picks: [uuid] }, { number: 5, picks: [] }],
};
const slot = { ...choice, color: '#765432' };
const drawing = {
  color: '#765432',
  slots: [slot],
  bands: [
    {
      ...slot,
      id: '39fb2dee-2f2c-4214-94dc-f46187824f19',
      depth: 0,
      start: 0,
      end: 1,
      ring: 'taste',
    },
  ],
};
const face = { publication_id: 1, edition, revision: 2, drawing };
const card = { ...summary, profile, choices: [slot] };
const history = {
  profile_faces: [face],
  aromas: [choice],
  total: 1,
  results: [card],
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
const account = {
  id: uuid,
  name: 'Member',
  email: null,
  method: 'github',
  receipt: terms.receipt,
  protected: false,
};
const snapshot = {
  schema_version: 1,
  created_at: date,
  account,
  terms: [terms.receipt],
  teas: [],
  tastings: [],
  observations: [],
  picks: [],
  grants: [],
  memberships: [],
  purged: [],
};
const exportedPick = { group_id: 3, node_id: uuid, intensity: 4 };
const sampleMembership = {
  key: 'lover',
  name: 'Tea Lover',
  benefits: ['premium_wheels'],
  ends_at: null,
  fallback: null,
};
const matrix = {
  features: ['premium_wheels'],
  plans: [
    {
      key: 'lover',
      name: 'Tea Lover',
      priority: 10,
      benefits: ['premium_wheels'],
      is_active: true,
    },
  ],
};
const successes = [
  example(
    'GET',
    'membership/',
    200,
    [sampleMembership],
    [{ ...sampleMembership, ends_at: 42 }],
    ['/ends_at'],
  ),
  example(
    'GET',
    'admin/memberships/matrix/',
    200,
    [matrix],
    [{ ...matrix, features: 42 }],
    ['/features'],
  ),
  example(
    'PATCH',
    'admin/memberships/matrix/',
    200,
    [matrix],
    [{ ...matrix, plans: 'bad' }],
    ['/plans'],
  ),
  example(
    'GET',
    'account/',
    200,
    [
      account,
      { ...account, name: null, method: null, receipt: null },
      { ...account, email: 'owner@example.org', protected: true },
    ],
    [
      { ...account, id: 'x' },
      { ...account, protected: 'yes' },
      { ...account, receipt: {} },
      { ...account, identity: uuid },
    ],
    ['/id', '/protected', '/receipt/accepted_at', '/identity'],
  ),
  example(
    'GET',
    'account/export/',
    200,
    [
      snapshot,
      {
        ...snapshot,
        picks: [exportedPick, { ...exportedPick, group_id: 4, intensity: null }],
        grants: [{ tasting_id: 4, include_notes: true }],
        purged: [{ draft_id: uuid, tasting_id: 7 }],
      },
    ],
    [
      { ...snapshot, schema_version: 2 },
      { ...snapshot, picks: [{}] },
      { ...snapshot, picks: [{ ...exportedPick, node_id: 'invalid' }] },
      { ...snapshot, picks: [{ ...exportedPick, canonical_id: uuid }] },
      { ...snapshot, grants: [{ tasting_id: 4, include_notes: false, token: 'x' }] },
      { ...snapshot, _actions: {} },
    ],
    [
      '/schema_version',
      '/picks/0/group_id',
      '/picks/0/node_id',
      '/picks/0/canonical_id',
      '/grants/0/token',
      '/_actions',
    ],
  ),
  ...['GET', 'POST'].map((method) =>
    example(
      method,
      'account/terms/',
      200,
      method === 'POST'
        ? [terms]
        : [
            terms,
            { ...terms, state: 'registration', receipt: null },
            { ...terms, state: 'required', receipt: null },
            { ...terms, state: 'notice' },
            { ...terms, state: 'dismissed' },
          ],
      [
        { ...terms, state: 'unknown' },
        { ...terms, receipt: { ...terms.receipt, accepted_at: 'today' } },
        { ...terms, documents: [reviewed] },
        { ...terms, owner: 'foreign' },
      ],
      ['/state', '/receipt/accepted_at', '/documents/0/language', '/owner'],
    ),
  ),
  example(
    'GET',
    'session/',
    200,
    [
      guest,
      {
        ...guest,
        feature_flags: {
          ...guest.feature_flags,
          auth_github: true,
          auth_google: false,
          auth_facebook: true,
        },
      },
      {
        ...guest,
        feature_flags: {
          ...guest.feature_flags,
          auth_github: true,
          auth_google: false,
          auth_facebook: false,
        },
      },
      {
        ...guest,
        feature_flags: {
          ...guest.feature_flags,
          auth_github: false,
          auth_google: false,
          auth_facebook: false,
        },
      },
      { ...member, feature_flags: { tea_taster_probe: true } },
      { ...member, feature_flags: { tea_taster_probe: false, tasting_styles: true } },
      {
        ...member,
        user: { ...sessionUser, premium_styles: true },
        feature_flags: { tea_taster_probe: false, tasting_styles: true, premium_wheels: true },
      },
    ],
    [
      { csrf: 'test' },
      { user: null },
      { ...guest, user: 'guest' },
      { ...guest, user: {} },
      { ...member, user: { ...member.user, id: 'invalid' } },
      { ...member, user: { ...member.user, role: 'owner' } },
      { ...member, user: sessionUser },
      { ...member, user: { ...sessionUser, premium_styles: null } },
      { ...member, user: { ...sessionUser, premium_styles: 'true' } },
      { ...guest, feature_flags: null },
      { ...guest, feature_flags: {} },
      { ...guest, feature_flags: { tea_taster_probe: 'true' } },
      { ...member, feature_flags: { tea_taster_probe: 1 } },
      { ...member, feature_flags: { tea_taster_probe: null } },
      { ...guest, feature_flags: { tea_taster_probe: true, tasting_styles: 'false' } },
      { ...member, feature_flags: { tea_taster_probe: false, tasting_styles: 1 } },
      { ...member, feature_flags: { tea_taster_probe: true, tasting_styles: null } },
      { ...member, feature_flags: { tea_taster_probe: true, premium_wheels: 'true' } },
      { ...guest, feature_flags: { tea_taster_probe: true, auth_github: 'true' } },
      { ...guest, feature_flags: { tea_taster_probe: true, auth_google: 0 } },
      { ...member, feature_flags: { tea_taster_probe: false, auth_facebook: null } },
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
      '/feature_flags/premium_wheels',
      '/feature_flags/auth_github',
      '/feature_flags/auth_google',
      '/feature_flags/auth_facebook',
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
    [
      history,
      { aromas: [], results: [], total: 0, profile_faces: [] },
      { ...history, profile_faces: [{ ...face, drawing: null }] },
      {
        ...history,
        results: [
          { ...card, tracking: false, profile: { ...profile, groups: [{ picks: [uuid] }] } },
        ],
      },
      { ...history, total: 41 },
      { ...history, results: [{ ...history.results[0], started_at: '2026-03-29T22:00:00Z' }] },
    ],
    [
      { ...history, total: '1' },
      { ...history, profile_faces: [{ ...face, publication_id: 0 }] },
      {
        ...history,
        profile_faces: [{ ...face, drawing: { ...drawing, slots: [{ ...slot, id: 'invalid' }] } }],
      },
      {
        ...history,
        profile_faces: [
          { ...face, drawing: { ...drawing, bands: [{ ...drawing.bands[0], depth: -1 }] } },
        ],
      },
      ...[{ number: 21 }, { picks: ['invalid'] }, { intensities: { [uuid]: 0 } }].map((change) => ({
        ...history,
        results: [{ ...card, profile: { ...profile, groups: [{ ...level, ...change }] } }],
      })),
      { ...history, aromas: [{ ...choice, id: 'invalid' }] },
      ...['en', 'ua', 'cs'].flatMap((language) => {
        const invalid = { ...choice, [language]: 42 };
        return [
          { ...history, aromas: [invalid] },
          { ...history, results: [{ ...card, choices: [{ ...invalid, color: '#765432' }] }] },
        ];
      }),
    ],
    [
      '/total',
      '/profile_faces/0/publication_id',
      '/profile_faces/0/drawing/slots/0/id',
      '/profile_faces/0/drawing/bands/0/depth',
      '/results/0/profile/groups/0/number',
      '/results/0/profile/groups/0/picks/0',
      '/results/0/profile/groups/0/intensities/' + uuid,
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
      [result, { ...result, wheel: cloud }],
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
      { ...publicResult, wheel: { revision: cloud.revision, root: cloud.root } },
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
      [
        path === 'wheels/current/'
          ? { ...wheel, alternatives: [{ ...edition, id: wheel.id }], previews: ['brush'] }
          : wheel,
        path === 'wheels/current/'
          ? {
              ...cloud,
              alternatives: [
                { ...cloud.edition, id: cloud.id },
                { ...edition, id: wheel.id },
              ],
            }
          : cloud,
        ...(path === 'wheels/current/'
          ? [
              {
                ...wheel,
                alternatives: [
                  { key: 'citrus', name: 'Citrus', style: 'citrus', id: 8, artwork_version: 1 },
                  { key: 'lotus', name: 'Lotus folio', style: 'lotus', id: 3, artwork_version: 1 },
                  { ...edition, id: wheel.id },
                  {
                    key: 'minimal',
                    name: 'Glazed Cup',
                    style: 'minimalist',
                    id: 5,
                    artwork_version: 2,
                  },
                ],
                previews: ['ripple', 'brush', 'folds'],
                premium_order: ['ripple', 'lotus', 'brush', 'minimal', 'folds'],
              },
            ]
          : []),
        { ...wheel, previews: [] },
        ...[
          ['lotus', 6, 2],
          ['brush', 7, 1],
          ['ripple', 8, 1],
          ['folds', 9, 1],
        ].map(([style, revision, artwork_version]) => ({
          ...cloud,
          revision,
          edition: {
            key: 'evening',
            name: 'Evening',
            style,
            artwork_version,
            composition: 'TeaWheel',
            premium: true,
          },
        })),
        { id: 1, published: date, revision: 1, root: wheel.root },
      ],
      [
        {
          ...cloud,
          root: { ...cloud.root, children: [{ ...cloud.root.children[0], family_key: 'invalid' }] },
        },
        { ...wheel, edition: { ...edition, composition: 'unknown' } },
        { ...wheel, edition: { ...edition, premium: 'yes' } },
        { ...wheel, edition: { ...edition, artwork_version: 0 } },
        { ...wheel, alternatives: [{ ...edition, id: 'one' }] },
        { ...wheel, previews: ['unlisted'] },
        { ...wheel, premium_order: [42] },
        { ...wheel, published: 'invalid' },
        { ...wheel, revision: -1 },
        { ...wheel, root: 7 },
        { ...wheel, root: { color: '', children: [{ ...wheel.root.children[0], en: 42 }] } },
        { id: 1, published: date, root: wheel.root },
        { id: 1, published: date },
      ],
      [
        '/root/children/0/family_key',
        '/edition/composition',
        '/edition/premium',
        '/edition/artwork_version',
        '/alternatives/0/id',
        '/previews/0',
        '/premium_order/0',
        '/published',
        '/revision',
        '/root',
        '/root/children/0/en',
        '/revision',
        '/revision',
      ],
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
const password = Object.values(passwordOperations).flatMap(({ path, method, errors, outcomes }) => {
  const route = 'account/auth/' + path;
  const full = '/api/v2/' + route;
  const wrap = (data) => ({ data, _links: {}, _actions: {} });

  return [
    example(method, route, 200, outcomes, [{ state: 'invalid' }], ['/state']),
    {
      ...example(
        method,
        route,
        200,
        outcomes.map(wrap),
        [
          wrap({ state: 'invalid' }),
          { ...wrap(outcomes[0]), _links: { unexpected: { href: '/account' } } },
          { ...wrap(outcomes[0]), _actions: { unexpected: { href: '/account' } } },
        ],
        ['/data/state', '/_links/unexpected', '/_actions/unexpected'],
      ),
      media: 'application/vnd.tea-taster+json',
    },
    ...errors.map((status) => problemExample(method, full, status)),
  ];
});
export const examples = [
  ...readiness,
  ...resources,
  ...vendorCases(resources),
  ...password,
  ...membershipExamples,
  ...invitationCases,
  ...invitationAdminCases,
];
