export const vendor = 'application/vnd.tea-taster+json';

// Keep each observed transition independent of generated operations and validator reuse.
const variants = {
  Granted: 'GET session/ 200',
  Revoked: 'GET session/ 200',
  Admin: 'GET session/ 200',
  pending: 'GET session/ 200',
  terms: 'GET account/terms/ 200',
  acceptTerms: 'POST account/terms/ 200',
  currentTerms: 'GET account/terms/ 200',
  discovery: 'GET session/ 200',
  guest: 'GET session/ 200',
  reconnect: 'GET session/ 200',
  csrf: 'DELETE session/ 403',
  logout: 'DELETE session/ 204',
  wheel: 'GET wheels/current/ 200',
  pinned: 'GET wheels/{id}/ 200',
  types: 'GET tea-types/ 200',
  create: 'POST teas/ 201',
  first: 'GET teas/ 200',
  next: 'GET teas/ 200',
  tea: 'GET teas/{id}/ 200',
  wrongVariant: 'PATCH teas/{id}/ 412',
  archive: 'PATCH teas/{id}/ 200',
  restoreTea: 'PATCH teas/{id}/ 200',
  save: 'POST tastings/ 201',
  replay: 'POST tastings/ 200',
  purged: 'POST tastings/ 200',
  conflict: 'POST tastings/ 409',
  timeline: 'GET tastings/ 200',
  profileSession: 'GET session/ 200',
  profileMixed: 'GET tastings/ 200',
  profileEmpty: 'GET tastings/ 200',
  month1: 'GET tastings/ 200',
  month2: 'GET tastings/ 200',
  month3: 'GET tastings/ 200',
  monthDay: 'GET tastings/ 200',
  monthInvalid: 'GET tastings/ 400',
  monthDenied: 'GET tastings/ 403',
  monthTrash: 'GET tastings/ 200',
  detail: 'GET tastings/{id}/ 200',
  correct: 'PATCH tastings/{id}/ 200',
  stale: 'PATCH tastings/{id}/ 412',
  grant: 'GET tastings/{id}/sharing/ 200',
  issue: 'PATCH tastings/{id}/sharing/ 200',
  consent: 'PATCH tastings/{id}/sharing/ 200',
  revoke: 'PATCH tastings/{id}/sharing/ 200',
  public: 'GET public/tastings/{token}/ 200',
  visible: 'GET public/tastings/{token}/ 200',
  signed: 'GET public/tastings/{token}/ 200',
  unavailable: 'GET public/tastings/{token}/ 404',
  active: 'GET tastings/{id}/state/ 200',
  move: 'PATCH tastings/{id}/state/ 200',
  restore: 'PATCH tastings/{id}/state/ 200',
  moveAgain: 'PATCH tastings/{id}/state/ 200',
  bin: 'GET trash/ 200',
  replaced: 'GET trash/ 200',
  stalePurge: 'POST trash/purges/ 409',
  purge: 'POST trash/purges/ 204',
  emptyBin: 'GET trash/ 200',
};

export function negotiatedCases() {
  const cases = {};

  for (const [name, description] of Object.entries(variants)) {
    const [method, path, status] = description.split(' ');
    const media = Number(status) >= 400 ? 'application/problem+json' : vendor;
    cases['vendor-' + name] = [method, '/api/v2/' + path, status, media].join(' ');
  }

  for (let i = 0; i < 41; i++) cases['vendor-monthSave' + i] = cases['vendor-save'];

  cases.monthPlain = 'GET /api/v2/tastings/ 200 application/json';
  cases.profileMixed = cases.monthPlain;
  cases.profileEmpty = cases.monthPlain;
  return cases;
}
