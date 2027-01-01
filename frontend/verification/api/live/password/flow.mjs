import { strict as assert } from 'node:assert';
import { randomUUID } from 'node:crypto';

import { vendor } from '#verification/api/live/negotiated/cases.mjs';
import { passwordOperations } from '#verification/api/password/cases.mjs';

const root = '/api/v2/account/auth/';
const sessionPath = '/api/v2/session/';
const password = 'Porcelain cup and tea leaves 2026!';
const replacement = 'Rounded teakettle over steam 2027!';
const verifyHeader = 'X-Email-Verification-Key';
const resetHeader = 'X-Password-Reset-Key';
const invalid = { key: 'unused-link' };

function outcome(result, state) {
  assert.equal((result.data ?? result).state, state);
}

function keyFromMail(log, email, page) {
  const expression = new RegExp('/account/' + page + '#key=([^\\s]+)');
  const match = log
    .split('-------------------------------------------------------------------------------')
    .filter((message) => message.includes('To: ' + email))
    .map((message) => expression.exec(message.replace(/=\r?\n/g, '')))
    .filter(Boolean)
    .at(-1);
  assert.ok(match, 'Expected the disposable email');
  return decodeURIComponent(match[1]);
}

function input(name, credentials, key = invalid.key) {
  if (name === 'Signup' || name === 'Login') return { body: credentials };

  if (name === 'VerifyLink') return { mailKey: { header: verifyHeader, value: key } };

  if (name === 'ResetLink') return { mailKey: { header: resetHeader, value: key } };

  if (name === 'Verify') return { body: { key } };

  if (name === 'RequestReset') return { body: { email: credentials.email } };

  if (name === 'Reset') return { body: { key, password: replacement } };

  return { body: { password: credentials.password, purpose: 'export' } };
}

async function start(client) {
  const res = await client.send(sessionPath);
  assert.equal(res.status, 200);
  return res.json();
}

async function negativeCases(call, guest, member, credentials) {
  for (const [name, { method, errors }] of Object.entries(passwordOperations)) {
    const client = name === 'Proof' ? member : guest;
    const valid = input(name, credentials);
    const cases = {
      400: { body: {} },
      403: { ...valid, omitCsrf: true },
      404: { ...valid, fixture: 'disabled' },
      406: { ...valid, accept: 'text/plain' },
      409: valid,
      415: { ...valid, form: true },
      503: { ...valid, fixture: 'mail-off' },
    };

    for (const status of errors.filter((code) => code !== 429)) {
      if (status === 503 && name === 'Login') continue;

      assert.ok(method === 'POST' || !('body' in cases[status]));
      await call(status === 409 ? member : client, 'password' + name + status, cases[status]);
    }
  }
}

async function throttle(client, name, values, call) {
  const { path, method } = passwordOperations[name];
  const { csrf } = await start(client);
  const headers = {
    'X-CSRFToken': csrf,
    'Content-Type': 'application/json',
    'X-Tea-Password-Fixture': 'enabled',
  };

  if (values.mailKey) headers[values.mailKey.header] = values.mailKey.value;

  for (let attempt = 0; attempt < 36; attempt++) {
    const response = await client.send(root + path, {
      method,
      headers,
      body: JSON.stringify(values.body),
    });
    await response.arrayBuffer();

    if (response.status === 429) {
      await call(client, 'password' + name + '429', values);
      return;
    }
  }

  throw Error('Expected the rate limit for ' + name);
}

export async function exercisePassword(create, call, mail) {
  const first = create();
  const second = create();
  const visitor = create();
  const email = 'reader-' + randomUUID() + '@example.test';
  const other = 'reader-' + randomUUID() + '@example.test';
  const credentials = { email, password };
  const alternate = { email: other, password };
  const negotiated = { accept: vendor };

  const offer = await call(first, 'passwordGuestOffer', negotiated);
  assert.ok(offer._actions['sign-in-email']);
  assert.ok(offer._actions['sign-up-email']);
  await call(second, 'passwordGuestSession');
  await start(visitor);

  outcome(await call(first, 'passwordSignup', { body: credentials }), 'check-email');
  outcome(
    await call(first, 'passwordDuplicate', {
      body: { ...credentials, email: email.toUpperCase() },
    }),
    'check-email',
  );
  outcome(
    await call(second, 'passwordSignupVendor', { body: alternate, ...negotiated }),
    'check-email',
  );
  outcome(await call(first, 'passwordPendingLogin', { body: credentials }), 'check-email');
  await call(first, 'passwordLogin503', { body: credentials, fixture: 'mail-off' });

  const message = await mail();
  const key = keyFromMail(message, email, 'verify-email');
  const secondKey = keyFromMail(message, other, 'verify-email');
  outcome(
    await call(visitor, 'passwordVerifyLink', input('VerifyLink', credentials, key)),
    'valid-link',
  );
  outcome(
    await call(first, 'passwordVerifyLinkVendor', {
      ...input('VerifyLink', alternate, secondKey),
      ...negotiated,
    }),
    'valid-link',
  );
  outcome(await call(visitor, 'passwordVerify', { body: { key } }), 'confirmed');
  outcome(
    await call(first, 'passwordVerifyVendor', { body: { key: secondKey }, ...negotiated }),
    'confirmed',
  );
  await call(visitor, 'passwordUsedVerification', { body: { key } });

  outcome(await call(first, 'passwordLogin', { body: credentials }), 'signed-in');
  outcome(
    await call(second, 'passwordLoginVendor', { body: alternate, ...negotiated }),
    'signed-in',
  );
  const pending = await call(first, 'passwordPendingOffer', negotiated);
  assert.ok(pending.data.user);
  assert.equal(pending._actions['save-tasting'], undefined);
  await call(first, 'passwordPremature');
  const { documents } = await call(first, 'passwordTerms');
  const document = documents.find(({ locale }) => locale === 'en');
  const accepted = {
    kind: 'terms',
    locale: 'en',
    version: document.version,
    digest: document.digest,
    accepted: true,
  };
  const review = await call(first, 'passwordAccept', { body: accepted, ...negotiated });
  assert.equal(review.data.state, 'current');

  const details = await call(first, 'passwordDetails', negotiated);
  assert.equal(details.data.method, 'password');
  assert.equal(details._actions['verify-export'].input, 'verify-password');
  outcome(await call(first, 'passwordProof', input('Proof', credentials)), 'proof-approved');
  const exported = await call(first, 'passwordExport');
  assert.equal(exported.account.id, details.data.id);
  outcome(
    await call(second, 'passwordProofVendor', { ...input('Proof', alternate), ...negotiated }),
    'proof-approved',
  );

  await negativeCases(call, visitor, second, credentials);
  await throttle(second, 'Proof', input('Proof', alternate), call);
  outcome(await call(visitor, 'passwordRequestReset', { body: { email } }), 'reset-requested');
  outcome(
    await call(visitor, 'passwordRequestResetVendor', { body: { email: other }, ...negotiated }),
    'reset-requested',
  );
  const messages = await mail();
  const reset = keyFromMail(messages, email, 'password-reset');
  const alternateReset = keyFromMail(messages, other, 'password-reset');
  outcome(
    await call(visitor, 'passwordResetLink', input('ResetLink', credentials, reset)),
    'valid-link',
  );
  outcome(
    await call(visitor, 'passwordResetLinkVendor', {
      ...input('ResetLink', alternate, alternateReset),
      ...negotiated,
    }),
    'valid-link',
  );
  outcome(
    await call(visitor, 'passwordReset', input('Reset', credentials, reset)),
    'password-reset',
  );
  outcome(
    await call(visitor, 'passwordResetVendor', {
      ...input('Reset', alternate, alternateReset),
      ...negotiated,
    }),
    'password-reset',
  );
  await call(visitor, 'passwordUsedReset', input('Reset', credentials, reset));
  await call(first, 'passwordOldSession');

  outcome(
    await call(visitor, 'passwordNewLogin', { body: { email, password: replacement } }),
    'signed-in',
  );
  outcome(
    await call(visitor, 'passwordDeleteProof', {
      body: { password: replacement, purpose: 'delete' },
    }),
    'proof-approved',
  );
  const deletion = await call(visitor, 'passwordDeleteOffer', negotiated);
  const confirmation = deletion._actions['delete-account'].values.confirmation;
  await call(visitor, 'passwordDelete', { body: { confirm: true, confirmation } });

  const fresh = create();

  for (const name of ['Signup', 'Login', 'RequestReset', 'ResetLink', 'Reset']) {
    await throttle(fresh, name, input(name, credentials), call);
  }
}
