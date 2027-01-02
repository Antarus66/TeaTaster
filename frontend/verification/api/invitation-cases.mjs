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

export const invitationName = (key, status, media = 'application/json') =>
  (media === vendor ? 'vendor-' : '') + 'invitation-' + key + '-' + status;

export function invitationCoverage() {
  return Object.fromEntries(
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
}
