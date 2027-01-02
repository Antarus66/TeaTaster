import { problemExample } from '#verification/openapi/cases/problems.mjs';

// Concrete examples for invitation administration, independent of the schema.
const id = 'eccf929a-094f-4fb9-84d9-58c0ef71e8a4';
const root = '/api/v2/admin/memberships/invitations/';
const detail = root + id + '/';
const date = '2027-01-15T12:00:00Z';
const row = {
  id,
  email: 'friend@example.invalid',
  plan: 'Tea Lover',
  duration_months: 6,
  created_at: '2027-01-01T12:00:00Z',
  expires_at: date,
  status: 'pending',
};
const create = {
  href: root,
  method: 'POST',
  type: 'application/json',
  input: 'create-membership-invitation',
  requires: ['csrf'],
  values: {},
};
const resend = {
  href: detail + 'resend/',
  method: 'POST',
  type: 'application/json',
  input: 'resend-membership-invitation',
  requires: ['csrf'],
  values: {},
};
const revoke = {
  href: detail,
  method: 'PATCH',
  type: 'application/json',
  input: 'revoke-membership-invitation',
  requires: ['csrf', 'if-match'],
  values: {},
  validator: 'self',
};
const item = {
  _links: { self: { href: detail } },
  _actions: { 'resend-membership-invitation': resend, 'revoke-membership-invitation': revoke },
};
const list = { results: [row], next: null };
const listEnvelope = {
  data: list,
  _links: { self: { href: root } },
  _actions: { 'create-membership-invitation': create },
  _items: { [id]: item },
};
const detailEnvelope = { data: row, ...item };
const entries = [
  ['GET', root, list, listEnvelope, 'next', [400, 403, 406]],
  ['GET', root + '{invitation_id}/', row, detailEnvelope, 'status', [403, 404, 406]],
  [
    'PATCH',
    root + '{invitation_id}/',
    row,
    detailEnvelope,
    'status',
    [400, 403, 404, 406, 409, 412, 415, 428],
  ],
];
export const invitationAdminCases = entries.flatMap(
  ([method, path, data, envelope, field, errors]) => {
    const invalid = { ...data, [field]: field === 'next' ? 'wrong' : 'unknown' };
    return [
      {
        method,
        path,
        status: '200',
        media: 'application/json',
        valid: [data],
        invalid: [invalid],
        invalidPaths: ['/' + field],
      },
      {
        method,
        path,
        status: '200',
        media: 'application/vnd.tea-taster+json',
        valid: [envelope],
        invalid: [
          { ...envelope, data: invalid },
          { ...envelope, _links: null },
          { ...envelope, _actions: null },
        ],
        invalidPaths: ['/data/' + field, '/_links', '/_actions'],
      },
      ...errors.map((status) => problemExample(method, path, status)),
    ];
  },
);
