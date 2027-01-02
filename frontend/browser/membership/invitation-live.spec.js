const { execFileSync } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const { resolve } = require('node:path');
const { enterProvider } = require('#browser/shared/login.js');
const { test, expect } = require('@playwright/test');

// This journey only runs against a disposable loopback Compose test project.
const project = process.env.TEA_TEST_PROJECT;
const origin = process.env.BASE_URL;
const root = resolve(__dirname, '../../..');
let fixture;
const password = 'Porcelain cup and tea leaves 2026!';

function compose(...args) {
  const url = new URL(origin || 'http://invalid');

  if (
    !(project?.startsWith('tea-invite-') || /^tea-ci-\d+-\d+-(1|2|all)$/.test(project || '')) ||
    process.env.MOCK_OAUTH !== '1' ||
    url.hostname !== '127.0.0.1' ||
    !url.port
  ) {
    throw Error('Disposable gateway required');
  }

  const command = [
    'compose',
    '--env-file',
    '/dev/null',
    '-p',
    project,
    '-f',
    root + '/compose.yaml',
    '-f',
    root + '/compose.test.yaml',
    ...args,
  ];
  return execFileSync('docker', command, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 }).trim();
}

function adminSession(name) {
  return compose(
    'exec',
    '-T',
    '-e',
    'FIXTURE_ADMIN=' + name,
    'api',
    'python',
    'manage.py',
    'shell',
    '-c',
    [
      'import os',
      'from django.contrib.auth.models import User',
      'from django.contrib.sessions.backends.db import SessionStore',
      'from tea.features.accounts.models import Identity',
      'from tea.features.accounts.terms.models import TermsReceipt',
      'from tea.features.accounts.terms.snapshots import current_terms',
      'u=User.objects.create_superuser(username=os.environ["FIXTURE_ADMIN"])',
      'Identity.objects.create(user=u)',
      'd=current_terms()[0]',
      'TermsReceipt.objects.create(user=u,version=d.version,digest=d.digest,locale=d.locale)',
      's=SessionStore()',
      's["_auth_user_id"]=str(u.pk)',
      's["_auth_user_backend"]="django.contrib.auth.backends.ModelBackend"',
      's["_auth_user_hash"]=u.get_session_auth_hash()',
      's.create()',
      'print(s.session_key)',
    ].join('; '),
  )
    .split(/\s+/)
    .at(-1);
}

async function issue(browser, email, admin) {
  const context = await browser.newContext();
  try {
    await context.addCookies([{ name: 'sessionid', value: admin, url: origin }]);
    const session = await context.request.get(origin + '/api/v2/session/');
    expect(session.status()).toBe(200);
    const { csrf } = await session.json();
    const response = await context.request.post(origin + '/api/v2/admin/memberships/invitations/', {
      headers: { 'X-CSRFToken': csrf },
      data: { email, plan: 'lover', duration_months: 6, operation_id: randomUUID(), locale: 'en' },
    });
    expect(response.status()).toBe(201);
    expect(response.headers().location).toMatch(
      /^\/api\/v2\/admin\/memberships\/invitations\/[^/]+\/$/,
    );
  } finally {
    await context.close();
  }
}

async function mailValue(email, expression) {
  let value;
  await expect
    .poll(
      () => {
        const log = compose('logs', '--no-log-prefix', '--no-color', 'api');
        const matches = log
          .split('-------------------------------------------------------------------------------')
          .filter((message) => message.includes('To: ' + email))
          .map((message) => expression.exec(message.replace(/=\r?\n/g, '')))
          .filter(Boolean);
        value = matches.at(-1)?.[1];
        return Boolean(value);
      },
      { timeout: 30000 },
    )
    .toBe(true);
  return decodeURIComponent(value);
}

test.skip(process.env.TEA_INVITATION_MAIL_JOURNEY !== '1', 'Requires isolated console-mail stack');

test.beforeEach(() => {
  const url = new URL(origin || 'http://invalid');

  if (compose('port', 'gateway', '80') !== url.host) throw Error('Unexpected gateway');

  compose('exec', '-T', 'api', 'test', '-f', '/app/mock_wsgi.py');
  compose(
    'exec',
    '-T',
    'api',
    'python',
    'manage.py',
    'shell',
    '-c',
    'from django.conf import settings; assert settings.EMAIL_BACKEND == "django.core.mail.backends.console.EmailBackend" and settings.PASSWORD_AUTH_MAIL',
  );
});

test.afterEach(async ({ page }) => {
  if (!fixture) return;

  if (fixture.socialCreated) {
    try {
      const response = await page.request.get(origin + '/api/v2/session/');
      fixture.identity = (await response.json()).user?.id || '';
    } catch {
      fixture.identity = '';
    }
  }

  compose(
    'exec',
    '-T',
    '-e',
    'FIXTURE_ADMIN=' + fixture.admin,
    '-e',
    'FIXTURE_ACCOUNT=' + fixture.account,
    '-e',
    'FIXTURE_INVITED=' + fixture.invited,
    '-e',
    'FIXTURE_ID=' + (fixture.identity || ''),
    'api',
    'python',
    'manage.py',
    'shell',
    '-c',
    [
      'import os',
      'from django.contrib.auth.models import User',
      'from tea.features.memberships.models import MembershipInvitation',
      'from tea.features.accounts.models import Identity',
      'Identity.objects.filter(pk=os.environ["FIXTURE_ID"]).first().user.delete() if os.environ["FIXTURE_ID"] and Identity.objects.filter(pk=os.environ["FIXTURE_ID"]).exists() else None',
      'MembershipInvitation.objects.filter(email__in=[os.environ["FIXTURE_ACCOUNT"],os.environ["FIXTURE_INVITED"]]).delete()',
      'User.objects.filter(username=os.environ["FIXTURE_ADMIN"]).delete()',
      'User.objects.filter(email__iexact=os.environ["FIXTURE_ACCOUNT"]).delete()',
    ].join('; '),
  );
  fixture = undefined;
});

async function enterFragment(page, path, value, marker) {
  await page.addInitScript(
    ({ target, fragment, id }) => {
      if (location.pathname === target && window.name !== id) {
        history.replaceState(history.state, '', location.pathname + '#' + fragment);
        window.name = id;
      }
    },
    { target: path, fragment: value, id: marker },
  );
  await page.goto(path);
}

test('invited member registers, confirms terms and proves the invited inbox', async ({
  page,
  browser,
}) => {
  page.setDefaultTimeout(15000);
  const id = randomUUID();
  const invited = 'gift-' + id + '@example.invalid';
  const account = 'member-' + id + '@example.invalid';
  fixture = { admin: 'admin-' + id, account, invited };
  const admin = adminSession(fixture.admin);
  await issue(browser, invited, admin);
  const invite = await mailValue(invited, /\/membership\/invitation\/#([A-Za-z0-9_-]+)/);
  await enterFragment(page, '/membership/invitation', invite, 'invitation-first');
  await page.getByRole('button', { name: 'Sign in or create an account' }).click();
  await page.getByRole('link', { name: 'Sign in with email' }).click();
  await page.getByRole('link', { name: 'Create an account' }).click();
  await page.getByLabel('Email address').fill(account);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Create an account' }).click();
  const key = await mailValue(account, /\/account\/verify-email#key=([^\s<]+)/);
  await enterFragment(page, '/account/verify-email', 'key=' + key, 'verification-first');
  await page.getByRole('button', { name: 'Confirm email' }).click();
  await page.getByRole('link', { name: 'Sign in', exact: true }).click();
  await page.getByLabel('Email address').fill(account);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('main').getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL(/\/membership\/invitation/);
  await page.getByRole('checkbox', { name: 'I agree to the Terms of Use.' }).check();
  await page
    .getByRole('button', { name: 'Accept terms' })
    .or(page.getByRole('button', { name: 'Create account', exact: true }))
    .click();
  await expect(page.getByText('Accept for ' + account, { exact: true })).toBeVisible();
  expect(new URL(page.url()).hash).toBe('');
  await page.getByRole('button', { name: 'Send a verification code' }).click();
  const code = await mailValue(invited, /Your invitation verification code is (\d{6})/);
  await page.getByLabel('Verification code').fill(code === '000000' ? '999999' : '000000');
  await page.getByRole('button', { name: 'Verify and accept' }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await page.getByLabel('Verification code').fill(code);
  await page.getByRole('button', { name: 'Verify and accept' }).click();
  await expect(page.getByText('Your gift is ready')).toBeVisible();
  const session = await (await page.request.get(origin + '/api/v2/session/')).json();
  expect(session.user.premium_styles).toBe(true);
  // An existing signed-in account can accept a second gift sent to its verified email.
  await issue(browser, account, admin);
  const second = await mailValue(account, /\/membership\/invitation\/#([A-Za-z0-9_-]+)/);
  await enterFragment(page, '/membership/invitation', second, 'invitation-second');
  await page.getByRole('button', { name: 'Accept gift' }).click();
  await expect(page.getByText('Your gift is ready')).toBeVisible();
});

test('social registration preserves the invitation and proves a separate inbox', async ({
  page,
  browser,
}) => {
  page.setDefaultTimeout(15000);
  const id = randomUUID();
  const invited = 'social-gift-' + id + '@example.invalid';
  fixture = { admin: 'social-admin-' + id, account: 'unused-' + id + '@example.invalid', invited };
  const admin = adminSession(fixture.admin);
  await issue(browser, invited, admin);
  const token = await mailValue(invited, /\/membership\/invitation\/#([A-Za-z0-9_-]+)/);
  await enterFragment(page, '/membership/invitation', token, 'social-invitation');
  await page.getByRole('button', { name: 'Sign in or create an account' }).click();
  await enterProvider(page, 'github', false, 'invitation');
  const create = page.getByRole('button', { name: 'Create account', exact: true });
  await expect(create).toBeVisible();
  await page.getByRole('checkbox', { name: 'I agree to the Terms of Use.' }).check();
  await create.click();
  fixture.socialCreated = true;
  await expect(page).toHaveURL(/\/membership\/invitation/);
  await expect(page.getByRole('button', { name: 'Send a verification code' })).toBeVisible();
  expect(new URL(page.url()).hash).toBe('');
  await page.getByRole('button', { name: 'Send a verification code' }).click();
  const code = await mailValue(invited, /Your invitation verification code is (\d{6})/);
  await page.getByLabel('Verification code').fill(code);
  await page.getByRole('button', { name: 'Verify and accept' }).click();
  await expect(page.getByText('Your gift is ready')).toBeVisible();
});
