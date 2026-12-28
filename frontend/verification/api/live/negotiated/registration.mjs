import { strict as assert } from 'node:assert';
import { vendor } from '#verification/api/live/negotiated/cases.mjs';
import { root, action, envelope, self } from '#verification/api/live/negotiated/controls.mjs';

export async function registration(call) {
  const pending = await call('vendor-pending', { accept: vendor });
  const path = root + 'account/terms/';
  assert.equal(pending.data.user, null);
  assert.equal(pending._links.terms.href, path);
  assert.deepEqual(Object.keys(pending._actions), ['sign-out']);
  const review = await call('termsPending');
  assert.equal(review.state, 'registration');
  assert.equal(review.receipt, null);
  assert.deepEqual(
    review.documents.map((doc) => doc.locale),
    ['en', 'ua', 'cs'],
  );
  const offer = await call('vendor-terms', { accept: vendor });
  assert.deepEqual(
    envelope(offer, self(path), { 'accept-terms': action(path, 'POST', 'accept-terms') }),
    review,
  );
  const { kind, locale, digest, version } = review.documents[1];
  const body = { kind, locale, digest, version, accepted: true };
  await call('termsFormat', { accept: 'text/html' });
  await call('termsPostFormat', { accept: 'text/html', body });
  await call('termsForm', { form: true, body });
  await call('termsCsrf', { omitCsrf: true, body });
  await call('termsMalformed', { body: { ...body, accepted: false } });
  await call('termsStale', { body: { ...body, version: 'stale' } });
  const result = envelope(await call('vendor-acceptTerms', { accept: vendor, body }), self(path));
  assert.equal(result.state, 'current');
  assert.deepEqual(result.receipt, {
    kind,
    locale,
    digest,
    version,
    accepted_at: result.receipt.accepted_at,
  });
  assert.ok(Number.isFinite(Date.parse(result.receipt.accepted_at)));
  assert.deepEqual(await call('termsDuplicate', { body }), result);
  assert.deepEqual(
    envelope(await call('vendor-currentTerms', { accept: vendor }), self(path)),
    result,
  );
}

export async function dismissal(call) {
  const path = root + 'account/terms/';
  const plain = await call('noticePlain');
  assert.equal(plain.state, 'notice');
  assert.equal(plain.receipt.version, '1.0.0');
  assert.notEqual(plain.version, plain.receipt.version);
  const review = await call('noticeOffer', { accept: vendor });
  const control = action(path + 'dismissals/', 'POST', 'dismiss-notice');
  assert.deepEqual(envelope(review, self(path), { 'dismiss-notice': control }), plain);
  const body = { version: plain.version };
  await call('dismissInvalid', { body: { ...body, accepted: true } });
  await call('dismissCsrf', { omitCsrf: true, body });
  await call('dismissForm', { form: true, body });
  await call('dismissFormat', { accept: 'text/html', body });
  await call('dismissStale', { body: { version: 'stale' } });
  await call('dismissNotice', { accept: vendor, body });
  await call('dismissAgain', { body });
  const saved = await call('noticeSaved', { accept: vendor });
  assert.deepEqual(envelope(saved, self(path)), { ...plain, state: 'dismissed' });
}
