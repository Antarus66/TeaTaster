'use strict';
// Run only against the disposable mock-OAuth gateway from journeys.sh.
const assert = require('node:assert/strict');
const { createRequire } = require('node:module');
const { resolve } = require('node:path');
const local = createRequire(resolve('package.json'));
const { chromium, expect: baseExpect } = local('@playwright/test');
const expect = baseExpect.configure({ timeout: 15_000 });
const providers = ['Google', 'Facebook', 'GitHub'];
const origin = process.env.BASE_URL;
const enabled = process.argv.slice(2);

async function checkDiscovery(request) {
  const session = await request.get('/api/v2/session/', {
    headers: { Accept: 'application/vnd.tea-taster+json' },
  });
  assert.equal(session.status(), 200);
  const { data, _actions: actions } = await session.json();
  assert.equal(data.user, null);
  assert.deepEqual(Object.keys(actions).sort(), enabled.map((key) => 'sign-in-' + key).sort());

  const standard = await request.get('/api/v2/session/');
  assert.equal(standard.status(), 200);
  assert.deepEqual((await standard.json()).feature_flags, data.feature_flags);

  for (const name of providers) {
    const key = name.toLowerCase();
    const available = enabled.includes(key);
    assert.equal(data.feature_flags['auth_' + key], available);
    const path = '/accounts/' + key + '/login/';
    const start = await request.post(path, {
      form: { csrfmiddlewaretoken: data.csrf, next: '/' },
      maxRedirects: 0,
    });
    if (available) {
      assert.equal(actions['sign-in-' + key].href, path);
      assert.equal(start.status(), 302);
      const target = new URL(start.headers().location);
      assert.equal(target.searchParams.get('redirect_uri'), origin + path + 'callback/');
      continue;
    }
    assert.equal(start.status(), 404);
    assert.equal(start.headers().location, undefined);
    const callback = await request.get(path + 'callback/?code=fixture&state=unused', {
      maxRedirects: 0,
    });
    assert.equal(callback.status(), 404);
    assert.equal(callback.headers().location, undefined);
  }
}

async function checkButtons(surface) {
  const choices = providers.filter((label) => enabled.includes(label.toLowerCase()));
  const buttons = surface.getByRole('button', { name: /^Sign in with / });
  await expect(buttons).toHaveCount(choices.length);
  for (const [index, label] of choices.entries()) {
    await expect(buttons.nth(index)).toHaveAccessibleName('Sign in with ' + label);
    await expect(buttons.nth(index)).toBeEnabled();
  }
}

async function verify() {
  assert.match(origin, /^http:\/\/127\.0\.0\.1:[1-9]\d{0,4}$/);
  assert.equal(process.env.MOCK_OAUTH, '1');
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ baseURL: origin, viewport: { width: 1440, height: 900 } });
    await checkDiscovery(context.request);
    const page = await context.newPage();
    await page.goto('/new-degustation');
    const details = page.getByRole('group', { name: 'Sign in to keep your history' });
    const trigger = page.getByRole('button', { name: 'Sign in', exact: true });
    if (enabled.length) {
      await checkButtons(details);
      await trigger.click();
      await checkButtons(page.getByRole('dialog', { name: 'Sign in', exact: true }));
    } else {
      await expect(details.getByRole('alert')).toHaveText('Sign-in is unavailable. Try reconnecting to your session.');
      await expect(trigger).toHaveCount(0);
      await checkButtons(details);
    }
    await context.close();
    console.log('Verified provider flags:', enabled.join(', ') || 'all disabled');
  } finally {
    await browser.close();
  }
}

verify().catch((error) => {
  // Avoid printing request bodies, authorization URLs or state values.
  console.error('Provider matrix failed:', error.name, error.stack?.match(/provider-flags\.cjs:\d+:\d+/)?.[0]);
  process.exitCode = 1;
});
