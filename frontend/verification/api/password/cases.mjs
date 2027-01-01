const root = '/api/v2/account/auth/';
const vendor = 'application/vnd.tea-taster+json';
const problem = 'application/problem+json';
const guestWrite = [400, 403, 404, 406, 409, 415];
const guestRead = [404, 406, 409];
const email = 'reader@example.test';

export const passwordOperations = {
  Signup: {
    path: 'signup/',
    method: 'POST',
    errors: [...guestWrite, 429, 503],
    outcomes: [{ state: 'check-email' }],
  },
  Login: {
    path: 'sign-in/',
    method: 'POST',
    errors: [...guestWrite, 429, 503],
    outcomes: [{ state: 'signed-in', next: '/' }, { state: 'check-email' }],
  },
  VerifyLink: {
    path: 'verify-email/',
    method: 'GET',
    errors: guestRead,
    outcomes: [{ state: 'valid-link', email }],
  },
  Verify: {
    path: 'verify-email/',
    method: 'POST',
    errors: guestWrite,
    outcomes: [{ state: 'confirmed' }],
  },
  RequestReset: {
    path: 'password-reset/',
    method: 'POST',
    errors: [...guestWrite, 429, 503],
    outcomes: [{ state: 'reset-requested' }],
  },
  ResetLink: {
    path: 'password-reset/confirm/',
    method: 'GET',
    errors: [...guestRead, 429],
    outcomes: [{ state: 'valid-link' }],
  },
  Reset: {
    path: 'password-reset/confirm/',
    method: 'POST',
    errors: [...guestWrite, 429],
    outcomes: [{ state: 'password-reset' }],
  },
  Proof: {
    path: 'reauthenticate/',
    method: 'POST',
    errors: [400, 403, 404, 406, 415, 429],
    outcomes: [{ state: 'proof-approved' }],
  },
};

export function passwordCases() {
  const cases = {};

  for (const [name, { path, method, errors }] of Object.entries(passwordOperations)) {
    const prefix = method + ' ' + root + path;
    cases['password' + name] = prefix + ' 200';
    cases['password' + name + 'Vendor'] = prefix + ' 200 ' + vendor;

    for (const status of errors) {
      cases['password' + name + status] = prefix + ' ' + status + ' ' + problem;
    }
  }

  return {
    ...cases,
    passwordGuestOffer: 'GET /api/v2/session/ 200 ' + vendor,
    passwordGuestSession: 'GET /api/v2/session/ 200',
    passwordPendingOffer: 'GET /api/v2/session/ 200 ' + vendor,
    passwordTerms: 'GET /api/v2/account/terms/ 200',
    passwordAccept: 'POST /api/v2/account/terms/ 200 ' + vendor,
    passwordDetails: 'GET /api/v2/account/ 200 ' + vendor,
    passwordExport: 'GET /api/v2/account/export/ 200',
    passwordDelete: 'DELETE /api/v2/account/ 204',
    passwordPremature: 'GET /api/v2/teas/ 403 ' + problem,
    passwordPendingLogin: 'POST ' + root + 'sign-in/ 200',
    passwordDuplicate: 'POST ' + root + 'signup/ 200',
    passwordUsedVerification: 'POST ' + root + 'verify-email/ 404 ' + problem,
    passwordUsedReset: 'POST ' + root + 'password-reset/confirm/ 404 ' + problem,
    passwordOldSession: 'GET /api/v2/account/ 403 ' + problem,
    passwordNewLogin: 'POST ' + root + 'sign-in/ 200',
    passwordDeleteProof: 'POST ' + root + 'reauthenticate/ 200',
    passwordDeleteOffer: 'GET /api/v2/account/ 200 ' + vendor,
  };
}
