import { strict as assert } from 'node:assert';

import { reviewRoot } from '@/shared/models/wheel';

export function checkPublic(received, detail, consent) {
  const { tea, wheel, groups, tracking, started_at, rating, notes } = detail;
  reviewRoot(received.wheel);
  assert.deepEqual(received, {
    tea: { name: tea.name, type_name: tea.type_name, producer: tea.producer, year: tea.year },
    wheel: { revision: wheel.revision, root: wheel.root },
    groups,
    tracking,
    started_at,
    rating,
    ...(consent ? { notes } : {}),
  });
}

async function invalidProofs(call, id, privateState, issued) {
  const stale = { id, revision: privateState.data.revision };
  const old = { id, ifMatch: privateState.etag };
  const body = { include_notes: true };
  const conflict = 'Refresh sharing state';
  assert.equal(await call('staleIssue', stale), conflict);
  assert.equal(await call('staleConsent', { ...stale, body }), conflict);
  assert.equal(await call('staleRevoke', stale), conflict);

  for (const name of ['unguardedIssue', 'unguardedConsent', 'unguardedRevoke']) {
    assert.equal(await call(name, { id }), 'Supply the current version');
  }

  for (const name of ['expiredIssue', 'expiredConsent', 'expiredRevoke']) {
    assert.equal(await call(name, old), 'Refresh the current version');
  }

  for (const name of ['invalidIssue', 'invalidRevoke']) {
    assert.equal(await call(name, { id, wildcard: true }), 'Expected specific entity tags');
  }

  await call('formConsent', { id, ifMatch: issued.etag, form: true });
  const invalid = await call('invalidConsent', {
    id,
    ifMatch: issued.etag,
    body: { include_notes: 'true' },
  });
  assert.deepEqual(JSON.parse(invalid), { include_notes: 'Expected a boolean' });
}

export async function share(call, detail) {
  const { id } = detail;
  const inspect = { id, capture: true };
  const current = await call('grant', inspect);
  assert.equal(current.data.path, null);
  assert.equal(current.data.include_notes, false);
  await call('headGrant', { id, etag: current.etag });
  await call('grantOptions', { id });
  const issued = await call('issue', { ...inspect, ifMatch: current.etag });
  const link = issued.data;
  assert.ok(link.path.startsWith('/share/') && !link.include_notes);
  assert.notEqual(current.data.revision, link.revision);
  assert.notEqual(current.etag, issued.etag);
  const visitor = { token: link.path.slice('/share/'.length), anonymous: true };
  await call('headPublic', visitor);
  checkPublic(await call('public', visitor), detail, false);
  await invalidProofs(call, id, current, issued);
  const consent = await call('consent', {
    ...inspect,
    ifMatch: issued.etag,
    body: { include_notes: true },
  });
  assert.ok(consent.data.include_notes && consent.data.path === link.path);
  assert.notEqual(consent.data.revision, link.revision);
  assert.notEqual(consent.etag, issued.etag);
  const repeated = await call('repeatedIssue', { ...inspect, ifMatch: consent.etag });
  assert.deepEqual(repeated, consent);
  checkPublic(await call('publicWithNotes', visitor), detail, true);
  const revoked = await call('revoke', { ...inspect, ifMatch: consent.etag });
  assert.equal(revoked.data.path, null);
  assert.equal(revoked.data.include_notes, false);
  assert.notEqual(revoked.data.revision, consent.data.revision);
  assert.notEqual(revoked.etag, consent.etag);
  assert.equal(
    await call('delayedIssue', { id, ifMatch: current.etag }),
    'Refresh the current version',
  );
  assert.deepEqual(await call('afterRevocation', inspect), revoked);
  assert.equal(await call('unavailable', visitor), 'Unavailable');
}
