import { problemExample } from '#verification/openapi/cases/problems.mjs';

// Independent, concrete response examples for invitation operations.
const date = '2027-01-15T12:00:00Z';
const uuid = 'eccf929a-094f-4fb9-84d9-58c0ef71e8a4';
const receipt = { id: uuid, state: 'pending', expires_at: date };
const preview = { plan: 'Tea Lover', duration_months: 6, expires_at: date };
const proof = { state: 'sent' };
const accepted = { plan: 'Tea Lover', ends_at: null, created: true };
const action = (name, path) => ({
  href: '/api/v2/membership-invitations/' + path + '/',
  method: 'POST',
  type: 'application/json',
  input: name,
  requires: ['csrf'],
  values: {},
});
const actions = {
  'membership-invitation-proof': action('membership-invitation-proof', 'proof'),
  'membership-invitation-accept': action('membership-invitation-accept', 'accept'),
};
const rows = [
  [
    'POST',
    'admin/memberships/invitations/',
    [200, 201],
    receipt,
    'state',
    [400, 403, 406, 409, 415, 503],
  ],
  [
    'POST',
    'admin/memberships/invitations/{invitation_id}/resend/',
    [200],
    receipt,
    'state',
    [400, 403, 404, 406, 415, 503],
  ],
  ['GET', 'membership-invitations/inspect/', [200], preview, 'plan', [403, 404, 406]],
  ['POST', 'membership-invitations/inspect/', [200], preview, 'plan', [400, 403, 404, 406, 415]],
  [
    'POST',
    'membership-invitations/proof/',
    [200],
    proof,
    'state',
    [400, 403, 404, 406, 415, 429, 503],
  ],
  ['POST', 'membership-invitations/accept/', [200], accepted, 'created', [400, 403, 404, 406, 415]],
];

export const invitationCases = rows.flatMap(([method, path, statuses, data, field, errors]) => {
  const full = '/api/v2/' + path;
  const invalid = { ...data, [field]: field === 'created' ? 'yes' : null };
  const inspection = path === 'membership-invitations/inspect/';
  const empty = { data, _links: {}, _actions: {} };
  const offered = { data, _links: {}, _actions: actions };
  return [
    ...statuses.flatMap((status) => [
      {
        method,
        path: full,
        status: String(status),
        media: 'application/json',
        valid: [data],
        invalid: [invalid],
        invalidPaths: ['/' + field],
      },
      {
        method,
        path: full,
        status: String(status),
        media: 'application/vnd.tea-taster+json',
        valid: inspection ? [empty, offered] : [empty],
        invalid: [
          { ...empty, data: invalid },
          { ...empty, _links: null },
          { ...empty, _actions: null },
        ],
        invalidPaths: ['/data/' + field, '/_links', '/_actions'],
      },
    ]),
    ...errors.map((status) => problemExample(method, full, status)),
  ];
});
