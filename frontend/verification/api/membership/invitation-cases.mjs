// Expected invitation responses, defined independently of the generated schema.
const vendor = 'application/vnd.tea-taster+json';
const problem = 'application/problem+json';
const root = '/api/v2/';
const definitions = {
  list: ['GET', 'admin/memberships/invitations/', [200], [400, 403, 406]],
  issue: ['POST', 'admin/memberships/invitations/', [200, 201], [400, 403, 406, 409, 415, 503]],
  detail: ['GET', 'admin/memberships/invitations/{invitation_id}/', [200], [403, 404, 406]],
  revoke: [
    'PATCH',
    'admin/memberships/invitations/{invitation_id}/',
    [200],
    [400, 403, 404, 406, 409, 412, 415, 428],
  ],
  resend: [
    'POST',
    'admin/memberships/invitations/{invitation_id}/resend/',
    [200],
    [400, 403, 404, 406, 415, 503],
  ],
  resume: ['GET', 'membership-invitations/inspect/', [200], [403, 404, 406]],
  inspect: ['POST', 'membership-invitations/inspect/', [200], [400, 403, 404, 406, 415]],
  proof: ['POST', 'membership-invitations/proof/', [200], [400, 403, 404, 406, 415, 429, 503]],
  accept: ['POST', 'membership-invitations/accept/', [200], [400, 403, 404, 406, 415]],
};

export const invitationName = (key, status, media = 'application/json', variant = '') =>
  (media === vendor ? 'vendor-' : '') +
  'invitation-' +
  key +
  '-' +
  status +
  (variant ? '-' + variant : '');

export function invitationCoverage() {
  const base = Object.fromEntries(
    Object.entries(definitions).flatMap(([key, [method, path, success, errors]]) => [
      ...success.flatMap((status) =>
        ['application/json', vendor].map((media) => [
          invitationName(key, status, media),
          `${method} ${root + path} ${status} ${media}`,
        ]),
      ),
      ...errors.map((status) => [
        invitationName(key, status),
        `${method} ${root + path} ${status} ${problem}`,
      ]),
    ]),
  );
  const variants = [
    ['list', 403, problem, 'member'],
    ['accept', 403, problem, 'wrong-account'],
    ['inspect', 200, 'application/json', 'proof-vendor'],
    ['inspect', 200, 'application/json', 'mail-disabled'],
    ['inspect', 200, 'application/json', 'accept-temporary'],
    ['inspect', 200, 'application/json', 'accept-lifetime'],
    ['inspect', 200, 'application/json', 'invalidated'],
    ['detail', 200, 'application/json', 'accepted'],
    ['detail', 200, 'application/json', 'fresh'],
    ['detail', 200, vendor, 'revoked'],
  ];

  for (const [key, status, media, variant] of variants) {
    const [method, path] = definitions[key];
    base[invitationName(key, status, media, variant)] =
      `${method} ${root + path} ${status} ${media}`;
  }

  return base;
}
