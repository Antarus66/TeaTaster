import { strict as assert } from 'node:assert';
import { randomUUID, createHash } from 'node:crypto';

import { operations } from '@/shared/http/validation/validators.mjs';
import { createSession } from '#verification/api/live/session.mjs';
import { compose } from '#verification/api/stack.mjs';

const vendor = 'application/vnd.tea-taster+json';
const digest = (token) => createHash('sha256').update(token).digest('hex');

function validator(method, path, status, media) {
  const template = path
    .split('?')[0]
    .replace(/\/[0-9a-f]{8}-[0-9a-f-]{27}\//i, '/{invitation_id}/');
  const row = operations.find(
    (item) =>
      item.method === method &&
      item.path === template &&
      Number(item.status) === status &&
      item.media === media,
  );
  assert.ok(row?.validate, 'Missing invitation response validator');
  return row.validate;
}

async function call(
  client,
  method,
  path,
  { body, status = 200, media = 'application/json', csrf, ifMatch, capture = false } = {},
) {
  const headers = {
    Accept: media,
    ...(body ? { 'Content-Type': 'application/json' } : {}),
    ...(csrf ? { 'X-CSRFToken': csrf } : {}),
    ...(ifMatch ? { 'If-Match': ifMatch } : {}),
  };
  const response = await client.send(path, {
    method,
    headers,
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  assert.equal(response.status, status, method + ' ' + path + ' status');
  const type = response.headers.get('content-type')?.split(';')[0];
  const actualMedia = status >= 400 ? 'application/problem+json' : media;
  assert.equal(type, actualMedia);
  const data = await response.json();
  assert.equal(
    validator(method, path, status, actualMedia)(data),
    true,
    'Invalid invitation response',
  );
  return capture ? { data, etag: response.headers.get('etag') } : data;
}

async function seed(project, tokenA, tokenB, tokenC, email, execute) {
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

async function removeInvitations(project, tokens, execute) {
  await execute(project, [
    'exec',
    '-T',
    '-e',
    'INV_HASH_A=' + digest(tokens[0]),
    '-e',
    'INV_HASH_B=' + digest(tokens[1]),
    '-e',
    'INV_HASH_C=' + digest(tokens[2]),
    'api',
    'python',
    'manage.py',
    'shell',
    '-c',
    'import os; from tea.features.memberships.models import MembershipInvitation; MembershipInvitation.objects.filter(token_hash__in=[os.environ["INV_HASH_A"],os.environ["INV_HASH_B"],os.environ["INV_HASH_C"]]).delete()',
  ]);
}

export async function exerciseInvitations(
  project,
  origin,
  fetchLocal = globalThis.fetch,
  execute = compose,
) {
  const guest = createSession(origin, fetchLocal);
  const tokens = [
    randomUUID().replaceAll('-', '') + randomUUID().replaceAll('-', ''),
    randomUUID().replaceAll('-', '') + randomUUID().replaceAll('-', ''),
    randomUUID().replaceAll('-', '') + randomUUID().replaceAll('-', ''),
  ];
  const fixtureEmail = 'invite-' + randomUUID() + '@example.invalid';
  let identity;
  try {
    await seed(project, ...tokens, fixtureEmail, execute);
    const bootstrap = await guest.send('/api/v2/session/');
    const initial = await bootstrap.json();
    let csrf = initial.csrf;
    await call(guest, 'POST', '/api/v2/admin/memberships/invitations/', {
      status: 403,
      csrf,
      body: {
        email: fixtureEmail,
        plan: 'lover',
        duration_months: 6,
        operation_id: randomUUID(),
        locale: 'en',
      },
    });

    for (const media of ['application/json', vendor]) {
      const p = await call(guest, 'POST', '/api/v2/membership-invitations/inspect/', {
        media,
        csrf,
        body: { token: tokens[0] },
      });
      assert.equal((p.data ?? p).plan, 'Tea Lover');
      assert.equal(JSON.stringify(p).includes(fixtureEmail), false);
    }

    await call(guest, 'POST', '/api/v2/membership-invitations/accept/', {
      status: 403,
      csrf,
      body: { identity: randomUUID(), confirm: true },
    });
    const cookie = guest.document.cookie.match(/(?:^|; )sessionid=([^;]+)/);
    assert.ok(cookie, 'Invitation inspection must establish a session');
    identity = await authenticate(project, cookie[1], fixtureEmail, execute);
    const logged = await guest.send('/api/v2/session/');
    const account = await logged.json();
    assert.equal(account.user.id, identity);
    csrf = account.csrf;

    for (const media of ['application/json', vendor]) {
      const p = await call(guest, 'GET', '/api/v2/membership-invitations/inspect/', { media });
      assert.equal((p.data ?? p).plan, 'Tea Lover');
    }

    await call(guest, 'POST', '/api/v2/membership-invitations/accept/', {
      status: 403,
      csrf,
      body: { identity: randomUUID(), confirm: true },
    });
    const first = await call(guest, 'POST', '/api/v2/membership-invitations/accept/', {
      csrf,
      body: { identity, confirm: true },
    });
    assert.equal(first.created, true);
    const replay = await call(guest, 'POST', '/api/v2/membership-invitations/accept/', {
      media: vendor,
      csrf,
      body: { identity, confirm: true },
    });
    assert.equal(replay.data.created, false);
    await call(guest, 'POST', '/api/v2/membership-invitations/inspect/', {
      status: 404,
      csrf,
      body: { token: tokens[0] },
    });
    await call(guest, 'POST', '/api/v2/membership-invitations/inspect/', {
      csrf,
      body: { token: tokens[1] },
    });
    const second = await call(guest, 'POST', '/api/v2/membership-invitations/accept/', {
      media: vendor,
      csrf,
      body: { identity, confirm: true },
    });
    assert.equal(second.data.created, true);
    assert.equal(second.data.ends_at, null);
    const secondReplay = await call(guest, 'POST', '/api/v2/membership-invitations/accept/', {
      csrf,
      body: { identity, confirm: true },
    });
    assert.equal(secondReplay.created, false);
    await call(guest, 'GET', '/api/v2/admin/memberships/invitations/', { status: 403 });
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
    const listPath =
      '/api/v2/admin/memberships/invitations/?search=' + encodeURIComponent(fixtureEmail);
    let pending;

    for (const media of ['application/json', vendor]) {
      const page = await call(guest, 'GET', listPath, { media });
      const data = page.data ?? page;
      pending = data.results.find((item) => item.status === 'pending');
      assert.ok(pending);
    }

    const detail = '/api/v2/admin/memberships/invitations/' + pending.id + '/';
    const plain = await call(guest, 'GET', detail, { capture: true });
    await call(guest, 'GET', detail, { media: vendor });
    await call(guest, 'PATCH', detail, { status: 428, csrf, body: { revoke: true } });
    await call(guest, 'PATCH', detail, {
      status: 412,
      csrf,
      body: { revoke: true },
      ifMatch: '"stale"',
    });
    const revoked = await call(guest, 'PATCH', detail, {
      csrf,
      body: { revoke: true },
      ifMatch: plain.etag,
    });
    assert.equal(revoked.status, 'revoked');
    const view = await call(guest, 'GET', detail, { media: vendor, capture: true });
    const again = await call(guest, 'PATCH', detail, {
      media: vendor,
      csrf,
      body: { revoke: true },
      ifMatch: view.etag,
    });
    assert.equal(again.data.status, 'revoked');
  } finally {
    await removeUser(project, fixtureEmail, execute);

    await removeInvitations(project, tokens, execute);
  }
}
