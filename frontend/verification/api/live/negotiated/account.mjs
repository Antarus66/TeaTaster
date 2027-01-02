import { strict as assert } from 'node:assert';
import { vendor } from '#verification/api/live/negotiated/cases.mjs';
import { root, link, self, envelope } from '#verification/api/live/negotiated/controls.mjs';

const path = root + 'account/';
const stale = { confirm: true, confirmation: 'a'.repeat(64) };
function verify(purpose) {
  return {
    method: 'POST',
    type: 'application/x-www-form-urlencoded',
    input: 'verify',
    href: '/accounts/github/login/',
    requires: ['csrf'],
    values: { next: '/account', purpose },
  };
}

export async function emptyAccount(call, login) {
  const session = await call('rightsSession');
  const account = await call('rights');
  assert.deepEqual(account, {
    id: session.user.id,
    name: session.user.name,
    email: null,
    method: 'github',
    receipt: account.receipt,
    protected: false,
  });
  assert.equal(account.receipt.locale, 'ua');
  await call('headAccount');
  await call('rightsFormat', { accept: 'text/html' });
  const offer = await call('rightsOffer', { accept: vendor });
  assert.deepEqual(
    envelope(offer, self(path), {
      'verify-delete': verify('delete'),
      'verify-export': verify('export'),
    }),
    account,
  );
  await call('exportBeforeProof');
  await call('exportFormat', { accept: 'text/html' });
  await login(session.csrf, 'export');
  const file = await call('rightsEmpty');
  assert.deepEqual(file, {
    account,
    schema_version: 1,
    created_at: file.created_at,
    terms: [account.receipt],
    teas: [],
    tastings: [],
    picks: [],
    observations: [],
    grants: [],
    memberships: [],
    purged: [],
  });
  assert.ok(Number.isFinite(Date.parse(file.created_at)));
}

function checkExportedPicks(file, original) {
  const tasting = file.tastings.find((row) => row.id === original.tasting);
  assert.equal(tasting?.wheel_id, original.wheel);
  const groups = file.observations.filter((row) => row.tasting_id === original.tasting);
  assert.equal(groups.length, 1);
  const [group] = groups;
  const picks = file.picks.filter((row) => row.group_id === group.id);
  assert.deepEqual(picks, [
    { group_id: group.id, node_id: original.node, intensity: original.intensity },
  ]);

  for (const [index, pick] of file.picks.entries()) {
    assert.deepEqual(Object.keys(pick).sort(), ['group_id', 'intensity', 'node_id']);
    const prior = file.picks[index - 1];

    if (prior) {
      assert.ok(
        prior.group_id < pick.group_id ||
          (prior.group_id === pick.group_id && prior.node_id < pick.node_id),
      );
    }
  }
}

export async function populatedAccount(call, login, owner, originalPick) {
  await login((await call('exportSession')).csrf, 'export');
  const offer = await call('exportOffer', { accept: vendor });
  envelope(
    offer,
    { ...self(path), 'export-account': link(path + 'export/') },
    { 'verify-delete': verify('delete') },
  );
  assert.equal(offer.data.id, owner.id);
  await call('headExport');
  const file = await call('exportPlain');
  const negotiated = envelope(await call('exportNegotiated', { accept: vendor }), {});
  assert.deepEqual({ ...file, created_at: negotiated.created_at }, negotiated);
  assert.deepEqual(file.account, offer.data);
  checkExportedPicks(file, originalPick);
  assert.ok(file.teas.length >= 100 && file.teas.some((row) => row.archived_at));
  assert.ok(file.purged.length >= 2);
  assert.ok(!JSON.stringify(file).includes('/share/'));
  await call('eraseStale', { body: stale });
  await login((await call('eraseSession')).csrf, 'delete');
  const confirmed = await call('eraseOffer', { accept: vendor });
  const { confirmation } = confirmed._actions['delete-account'].values;
  assert.match(confirmation, /^[0-9a-f]{64}$/);
  assert.deepEqual(
    envelope(confirmed, self(path), {
      'verify-export': verify('export'),
      'delete-account': {
        method: 'DELETE',
        type: 'application/json',
        href: path,
        input: 'delete-account',
        requires: ['csrf'],
        values: { confirmation },
      },
    }),
    offer.data,
  );
  const body = { confirmation, confirm: true };
  await call('eraseCsrf', { body, omitCsrf: true });
  await call('eraseInvalid', { body: { ...body, confirm: false } });
  await call('eraseFormat', { body, accept: 'text/html' });
  await call('eraseForm', { body, form: true });
  await call('erase', { body, accept: vendor });
  await call('eraseRepeated', { body });
  const guest = await call('erasedSession');
  assert.equal(guest.user, null);
  await login(guest.csrf);
  const review = await call('returnTerms');
  assert.equal(review.state, 'registration');
  const { kind, locale, digest, version } = review.documents[0];
  await call('returnAgreement', { body: { kind, locale, digest, version, accepted: true } });
  const replacement = await call('returnRights');
  assert.notEqual(replacement.id, owner.id);
  return replacement.id;
}

export async function unavailableAccount(call) {
  await call('rightsUnavailable');
  await call('exportUnavailable');
  await call('eraseUnavailable', { body: stale });
}
