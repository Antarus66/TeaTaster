import { strict as assert } from 'node:assert';
import { randomUUID, createHash } from 'node:crypto';

import { invitationName } from '#verification/api/membership/invitation-cases.mjs';
import { createSession } from '#verification/api/live/session.mjs';
import { compose } from '#verification/api/stack.mjs';

const vendor = 'application/vnd.tea-taster+json';
const digest = (token) => createHash('sha256').update(token).digest('hex');

async function seed(project, tokenA, tokenB, tokenC, tokenD, email, execute) {
  await execute(project, [
    'exec',
    '-T',
    '-e',
    'INV_HASH_A=' + digest(tokenA),
    '-e',
    'INV_HASH_B=' + digest(tokenB),
    '-e',
    'INV_HASH_C=' + digest(tokenC),
    '-e',
    'INV_HASH_D=' + digest(tokenD),
    '-e',
    'INV_EMAIL=' + email,
    'api',
    'python',
    'manage.py',
    'shell',
    '-c',
    [
      'import os',
      'from datetime import timedelta',
      'from django.utils import timezone',
      'from tea.features.memberships.models import SubscriptionPlan, MembershipInvitation',
      'p=SubscriptionPlan.objects.get(key="lover")',
      'e=os.environ["INV_EMAIL"]',
      'MembershipInvitation.objects.create(email=e,plan=p,duration_months=6,token_hash=os.environ["INV_HASH_A"],expires_at=timezone.now()+timedelta(days=14))',
      'MembershipInvitation.objects.create(email=e,plan=p,duration_months=None,token_hash=os.environ["INV_HASH_B"],expires_at=timezone.now()+timedelta(days=14))',
      'MembershipInvitation.objects.create(email=e,plan=p,duration_months=6,token_hash=os.environ["INV_HASH_C"],expires_at=timezone.now()+timedelta(days=14))',
      'MembershipInvitation.objects.create(email=e,plan=p,duration_months=6,token_hash=os.environ["INV_HASH_D"],expires_at=timezone.now()+timedelta(days=14))',
    ].join('; '),
  ]);
}

async function authenticate(project, sessionKey, email, execute) {
  const result = await execute(project, [
    'exec',
    '-T',
    '-e',
    'INV_SESSION=' + sessionKey,
    '-e',
    'INV_EMAIL=' + email,
    'api',
    'python',
    'manage.py',
    'shell',
    '-c',
    [
      'import os',
      'from django.contrib.auth.models import User',
      'from django.contrib.sessions.backends.db import SessionStore',
      'from allauth.account.models import EmailAddress',
      'from tea.models import Identity, TermsReceipt',
      'from tea.features.accounts.terms.snapshots import current_terms',
      'u=User.objects.create_user(username=os.environ["INV_EMAIL"])',
      'identity=Identity.objects.create(user=u)',
      'd=current_terms()[0]',
      'TermsReceipt.objects.create(user=u,version=d.version,digest=d.digest,locale=d.locale)',
      'EmailAddress.objects.create(user=u,email=os.environ["INV_EMAIL"],verified=True)',
      'session=SessionStore(session_key=os.environ["INV_SESSION"])',
      'session["_auth_user_id"]=str(u.pk)',
      'session["_auth_user_backend"]="django.contrib.auth.backends.ModelBackend"',
      'session["_auth_user_hash"]=u.get_session_auth_hash()',
      'session.save()',
      'print(identity.pk)',
    ].join('; '),
  ]);
  return result.trim().split(/\s+/).at(-1);
}

async function removeUser(project, email, execute) {
  await execute(project, [
    'exec',
    '-T',
    '-e',
    'INV_EMAIL=' + email,
    'api',
    'python',
    'manage.py',
    'shell',
    '-c',
    'import os; from django.contrib.auth.models import User; User.objects.filter(username=os.environ["INV_EMAIL"]).delete()',
  ]);
}

export async function exerciseInvitations(project, origin, fetchLocal, invoke, execute = compose) {
  const guest = createSession(origin, fetchLocal);
  const tokens = Array.from(
    { length: 4 },
    () => randomUUID().replaceAll('-', '') + randomUUID().replaceAll('-', ''),
  );
  const email = 'invite-' + randomUUID() + '@example.invalid';
  const unknown = randomUUID();
  let identity;
  const call = (key, status, input = {}, media = 'application/json') => {
    const { variant, ...request } = input;
    return invoke(guest, invitationName(key, status, media, variant), {
      ...(media === vendor ? { accept: vendor } : {}),
      ...request,
    });
  };
  const post = (key, status, body, extra = {}, media) =>
    call(key, status, { body, ...extra }, media);
  const inspect = (token, media, variant) => post('inspect', 200, { token }, { variant }, media);
  const proof = (status, extra = {}, media) =>
    post('proof', status, { locale: 'en' }, extra, media);
  const accept = (status, who, extra = {}, media) =>
    post('accept', status, { identity: who, confirm: true }, extra, media);
  try {
    await seed(project, ...tokens, email, execute);
    const bootstrap = await guest.send('/api/v2/session/');
    const initial = await bootstrap.json();
    const baseIssue = {
      email,
      plan: 'lover',
      duration_months: 6,
      operation_id: randomUUID(),
      locale: 'en',
    };
    await post('issue', 403, baseIssue);
    await call('list', 403);
    await call('detail', 403, { id: unknown });
    await post('revoke', 403, { revoke: true }, { id: unknown });
    await post('resend', 403, { locale: 'en' }, { id: unknown });
    await proof(403);
    await accept(403, unknown);
    await call('resume', 404);
    await call('resume', 403, { query: '?bad=1' });
    await call('resume', 406, { accept: 'text/html' });
    await post('inspect', 400, {});
    await post('inspect', 403, { token: tokens[0] }, { omitCsrf: true });
    await post('inspect', 404, { token: 'invalid-token-value-that-is-long-enough' });
    await post('inspect', 406, { token: tokens[0] }, { accept: 'text/html' });
    await post('inspect', 415, { token: tokens[0] }, { form: true });
    await inspect(tokens[0]);
    await inspect(tokens[0], vendor);
    const cookie = guest.document.cookie.match(/(?:^|; )sessionid=([^;]+)/);
    assert.ok(cookie, 'Invitation inspection must establish a session');
    identity = await authenticate(project, cookie[1], email, execute);
    const logged = await guest.send('/api/v2/session/');
    const account = await logged.json();
    assert.equal(account.user.id, identity);
    await call('resume', 200);
    await call('resume', 200, {}, vendor);
    await call('list', 403, { variant: 'member' });
    await post('accept', 400, {});
    await accept(403, unknown, { variant: 'wrong-account' });
    await accept(406, identity, { accept: 'text/html' });
    await accept(415, identity, { form: true });
    await post('proof', 400, {});
    await proof(406, { accept: 'text/html' });
    await proof(415, { form: true });
    await proof(200, { fixture: 'enabled' });
    await proof(429, { fixture: 'enabled' });
    await inspect(tokens[1], undefined, 'proof-vendor');
    await proof(200, { fixture: 'enabled' }, vendor);
    await inspect(tokens[2], undefined, 'mail-disabled');
    await proof(503, { fixture: 'mail-off' });
    await inspect(tokens[0], undefined, 'accept-temporary');
    const first = await accept(200, identity);
    assert.equal(first.created, true);
    await inspect(tokens[1], undefined, 'accept-lifetime');
    const second = await accept(200, identity, {}, vendor);
    assert.equal(second.data.created, true);
    assert.equal(second.data.ends_at, null);
    // Bind a fresh invitation, then invalidate it before proof and acceptance.
    await inspect(tokens[3], undefined, 'invalidated');
    await execute(project, [
      'exec',
      '-T',
      '-e',
      'INV_HASH=' + digest(tokens[3]),
      'api',
      'python',
      'manage.py',
      'shell',
      '-c',
      'import os; from django.utils import timezone; from tea.features.memberships.models import MembershipInvitation; MembershipInvitation.objects.filter(token_hash=os.environ["INV_HASH"]).update(revoked_at=timezone.now())',
    ]);
    await proof(404, { fixture: 'enabled' });
    await accept(404, identity);
    await execute(project, [
      'exec',
      '-T',
      '-e',
      'TEST_IDENTITY=' + identity,
      'api',
      'python',
      'manage.py',
      'shell',
      '-c',
      'import os; from tea.models import Identity; u=Identity.objects.get(pk=os.environ["TEST_IDENTITY"]).user; u.is_staff=True; u.is_superuser=True; u.save(update_fields=["is_staff","is_superuser"])',
    ]);
    await call('list', 400, { query: '?page=0' });
    await call('list', 406, { accept: 'text/html' });
    const listing = await call('list', 200, { query: '?search=' + encodeURIComponent(email) });
    await call('list', 200, { query: '?search=' + encodeURIComponent(email) }, vendor);
    const accepted = listing.results.find((row) => row.status === 'accepted');
    const pending = listing.results.find((row) => row.status === 'pending');
    assert.ok(accepted && pending);
    await call('detail', 404, { id: unknown });
    await call('detail', 406, { id: pending.id, accept: 'text/html' });
    const detail = await call('detail', 200, { id: pending.id, capture: true });
    await call('detail', 200, { id: pending.id }, vendor);
    const acceptedDetail = await call('detail', 200, {
      id: accepted.id,
      capture: true,
      variant: 'accepted',
    });
    await post('revoke', 400, {}, { id: pending.id, ifMatch: detail.etag });
    await post('revoke', 404, { revoke: true }, { id: unknown });
    await post(
      'revoke',
      406,
      { revoke: true },
      { id: pending.id, ifMatch: detail.etag, accept: 'text/html' },
    );
    await post('revoke', 409, { revoke: true }, { id: accepted.id, ifMatch: acceptedDetail.etag });
    await post('revoke', 412, { revoke: true }, { id: pending.id, ifMatch: '"stale"' });
    await post(
      'revoke',
      415,
      { revoke: true },
      { id: pending.id, ifMatch: detail.etag, form: true },
    );
    await post('revoke', 428, { revoke: true }, { id: pending.id });
    await post('resend', 400, {}, { id: pending.id });
    await post('resend', 404, { locale: 'en' }, { id: unknown });
    await post('resend', 406, { locale: 'en' }, { id: pending.id, accept: 'text/html' });
    await post('resend', 415, { locale: 'en' }, { id: pending.id, form: true });
    await post('resend', 200, { locale: 'en' }, { id: pending.id, fixture: 'enabled' });
    await post('resend', 200, { locale: 'en' }, { id: pending.id, fixture: 'enabled' }, vendor);
    await post('resend', 503, { locale: 'en' }, { id: pending.id, fixture: 'mail-off' });
    const fresh = await call('detail', 200, { id: pending.id, capture: true, variant: 'fresh' });
    await post('revoke', 200, { revoke: true }, { id: pending.id, ifMatch: fresh.etag });
    const tagged = await call(
      'detail',
      200,
      { id: pending.id, capture: true, variant: 'revoked' },
      vendor,
    );
    await post('revoke', 200, { revoke: true }, { id: pending.id, ifMatch: tagged.etag }, vendor);
    await post('issue', 400, {});
    await post('issue', 406, baseIssue, { accept: 'text/html' });
    await post('issue', 415, baseIssue, { form: true });
    await post('issue', 201, baseIssue, { fixture: 'enabled' });
    await post('issue', 200, baseIssue, { fixture: 'enabled' });
    const otherIssue = { ...baseIssue, operation_id: randomUUID() };
    await post('issue', 201, otherIssue, { fixture: 'enabled' }, vendor);
    await post('issue', 200, otherIssue, { fixture: 'enabled' }, vendor);
    await post('issue', 409, { ...baseIssue, email: 'changed-' + email }, { fixture: 'enabled' });
    await post('issue', 503, { ...baseIssue, operation_id: randomUUID() }, { fixture: 'mail-off' });
  } finally {
    await removeUser(project, email, execute);
    await execute(project, [
      'exec',
      '-T',
      '-e',
      'INV_EMAIL=' + email,
      'api',
      'python',
      'manage.py',
      'shell',
      '-c',
      'import os; from tea.features.memberships.models import MembershipInvitation; MembershipInvitation.objects.filter(email=os.environ["INV_EMAIL"]).delete()',
    ]);
  }
}
