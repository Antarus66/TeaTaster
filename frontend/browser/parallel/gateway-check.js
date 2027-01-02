const assert = require('node:assert/strict');
const { chromium, expect } = require('@playwright/test');
const { fixture, issue, read, readResponse } = require('#browser/shared/fixture.js');
const {
  createNamespace,
  fixtureCode,
  isolateContext,
} = require('#browser/shared/isolation/index.js');
const { login } = require('#browser/shared/login.js');

async function account(browser, baseURL) {
  const namespace = createNamespace();
  const context = await browser.newContext({ baseURL });
  isolateContext(context, baseURL, namespace);
  const page = await context.newPage();
  const tasting = await fixture(page);
  const owner = (await read(page, 'session/')).user.id;
  const grant = await issue(page, 'tastings/' + tasting.id + '/');
  return { page, owner, namespace, tasting, grant };
}

async function erase(page, origin) {
  await page.unroute('**/accounts/*/login/');
  await page.route('**/accounts/github/login/', async (route) => {
    const input = new URLSearchParams(route.request().postData());
    assert.equal(input.get('purpose'), 'delete');
    const response = await route.fetch({ maxRedirects: 0 });
    assert.equal(response.status(), 302);
    const provider = new URL(response.headers().location);
    const callback = new URL(provider.searchParams.get('redirect_uri'));
    assert.equal(callback.origin, origin);
    assert.equal(callback.pathname, '/accounts/github/login/callback/');
    callback.searchParams.set('state', provider.searchParams.get('state'));
    callback.searchParams.set('code', fixtureCode(page.context(), callback));
    await route.fulfill({ status: 302, headers: { location: callback.href } });
  });
  await page.goto('/account');
  await page.getByRole('button', { name: 'Verify to delete' }).click();
  await page.getByRole('button', { name: 'Delete account', exact: true }).click();
  const response = page.waitForResponse(
    (entry) => entry.url() === origin + '/api/v2/account/' && entry.request().method() === 'DELETE',
  );
  await page.getByRole('button', { name: 'Delete permanently' }).click();
  assert.equal((await response).status(), 204);
}

let stage = 'gateway preflight';

async function verify() {
  const baseURL = process.env.BASE_URL;
  const gateway = new URL(baseURL);
  assert.equal(process.env.MOCK_OAUTH, '1');
  assert.equal(gateway.hostname, '127.0.0.1');
  assert.equal(gateway.protocol, 'http:');
  assert.ok(gateway.port);
  const browser = await chromium.launch();

  try {
    stage = 'isolated registration and sharing';
    const concurrent = Number(process.env.TEA_LOCAL_JOURNEY_WORKERS) > 1;
    const [first, second] = concurrent
      ? await Promise.all([account(browser, baseURL), account(browser, baseURL)])
      : [await account(browser, baseURL), await account(browser, baseURL)];
    assert.ok(first.owner !== second.owner, 'Same provider must create separate accounts');
    stage = 'reauthentication and private access';
    const reconnect = await browser.newContext({ baseURL });
    isolateContext(reconnect, baseURL, first.namespace);
    const page = await reconnect.newPage();
    await page.goto('/');
    await login(page);
    assert.ok((await read(page, 'session/')).user.id === first.owner, 'Identity changed');
    assert.equal((await readResponse(page, 'tastings/' + second.tasting.id + '/')).status(), 404);
    stage = 'erasure and grant isolation';
    await erase(page, gateway.origin);
    await expect(second.page.getByLabel('Profile menu')).toBeVisible();
    assert.ok(
      (await read(second.page, 'session/')).user.id === second.owner,
      'Other session changed',
    );

    for (const [member, status] of [
      [first, 404],
      [second, 200],
    ]) {
      const url = new URL(member.grant.path, baseURL);
      const token = url.pathname.split('/').filter(Boolean).at(-1);
      assert.equal(
        (await readResponse(second.page, 'public/tastings/' + token + '/')).status(),
        status,
      );
    }

    console.log('Concurrent gateway identities, private writes, grants and erasure passed');
  } finally {
    await browser.close();
  }
}

verify().catch((error) => {
  console.error('Concurrent gateway identity check failed during ' + stage);

  for (const frame of String(error.stack)
    .split('\n')
    .filter((line) => /^\s+at /.test(line))) {
    console.error(frame);
  }

  process.exitCode = 1;
});
