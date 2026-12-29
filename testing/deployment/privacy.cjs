// Run through privacy.py. Never print browser messages, locations, headers or fixture values.
const assert = require('node:assert/strict');
const { createInterface } = require('node:readline');
const { expect } = require('node:module').createRequire(process.cwd() + '/package.json')('@playwright/test');
const { observe, drain, verify, controls, chromium, origin } = require('./csp.cjs');

const avatars = ['avatars.githubusercontent.com', 'lh3.googleusercontent.com', 'graph.facebook.com'];
// Playwright route failures may include request headers. Bound asynchronous errors too.
process.on('unhandledRejection', () => {
  console.error('Browser request failed');
  process.exit(1);
});
const seen = new Set();
const button = (page, name) => page.getByRole('button', { name, exact: true });
const wheel = page => page.locator('[data-aroma-wheel]').first();
const marker = page => page.locator('noscript[data-n-css]').getAttribute('data-n-css');
let phase = 'start';

async function open(browser, width, locale, anonymous = false) {
  const context = await browser.newContext({
    ignoreHTTPSErrors: true, reducedMotion: 'reduce',
    viewport: { width, height: width === 390 ? 844 : 900 },
  });
  const state = { context, errors: 0, assets: 0, privateCalls: 0 };
  context.setDefaultTimeout(6000);
  await observe(context);
  await context.addInitScript(locale => {
    if (location.origin !== 'https://tea.example.test') return;
    localStorage.setItem('tea.language', locale);
    window.draftAccess = 0;
    for (const name of ['getItem', 'setItem', 'removeItem']) {
      const original = Storage.prototype[name];
      Storage.prototype[name] = function (key, ...args) {
        if (key === 'tea.drafts') window.draftAccess++;
        return original.call(this, key, ...args);
      };
    }
  }, locale);
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === origin) {
      if (url.pathname.startsWith('/api/')) {
        const request = route.request();
        if (!url.pathname.startsWith('/api/v2/') ||
            request.headers().accept !== 'application/vnd.tea-taster+json') state.errors++;
        if (anonymous && (request.method() !== 'GET' ||
            !url.pathname.startsWith('/api/v2/public/tastings/'))) state.privateCalls++;
      }
      return route.continue();
    }
    if (avatars.some(host => url.href === 'https://' + host + '/fixture.png')) {
      return route.fulfill({ path: 'public/paper-fibre.png', contentType: 'image/png' });
    }
    state.errors++;
    return route.abort();
  });
  context.on('page', page => {
    page.on('pageerror', () => state.errors++);
    page.on('console', message => {
      if (message.type() === 'error' && /hydration|Minified React error/i.test(message.text())) state.errors++;
    });
    page.on('response', r => {
      if (r.url().includes('/_next/static/') && r.headers()['cache-control']?.includes('immutable')) state.assets++;
    });
  });
  state.page = await context.newPage();
  state.t = require('../../frontend/src/shared/i18n/locales/' + locale + '.json');
  state.phone = width === 390;
  state.language = locale === 'ua' ? 'uk' : 'en';
  state.anonymous = anonymous;
  return state;
}

async function check(state) {
  const { page, nonce } = state;
  const events = await drain(page);
  if (events?.length) console.error('Policy event count', phase, events.length);
  verify(events);
  assert.equal(state.errors, 0);
  assert.equal(state.privateCalls, 0);
  if (state.anonymous) assert.equal(await page.evaluate(() => window.draftAccess), 0);
  if (!nonce) return;
  assert.ok((await marker(page)) === nonce);
  assert.ok(await page.evaluate(value => {
    const styles = [...document.querySelectorAll('style')];
    return styles.some(tag => tag.dataset.emotion) && styles.every(tag => tag.nonce === value);
  }, nonce));
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(245, 241, 230)');
  await expect(page.locator('header .brand')).toHaveCSS('font-family', /^"Shippori Mincho",/);
}

async function visit(state, path, mode, status = 200, navigation) {
  if (state.nonce) await check(state);
  const { page } = state;
  return documentResponse(state, await page.goto(origin + path, navigation), mode, status);
}

async function documentResponse(state, response, mode, status) {
  const { page } = state;
  assert.equal(response.status(), status);
  const headers = await response.headersArray();
  const field = 'content-security-policy' + (mode === 'report-only' ? '-report-only' : '');
  const resources = headers.filter(h => h.name.toLowerCase() === field && h.value.includes('default-src'));
  assert.equal(resources.length, 1);
  assert.equal(response.headers()['x-tea-style-nonce'], undefined);
  const nonce = await marker(page);
  assert.ok(nonce && !seen.has(nonce));
  seen.add(nonce);
  state.nonce = nonce;
  assert.ok(resources[0].value.includes("style-src-elem 'self' 'nonce-" + nonce + "'"));
  await expect(page.locator('html')).toHaveAttribute('lang', state.language);
  await check(state);
  return resources[0].value;
}

async function draftLeaf({ page, phone, language }) {
  await expect(wheel(page)).toBeVisible();
  const compact = phone && await wheel(page).getAttribute('data-artwork') === 'shino';
  const lemon = language === 'uk' ? 'Лимон' : 'Lemon';
  if (!compact) return page.getByLabel(lemon, { exact: true });
  // The compact Shino wheel opens leaf buttons in the selections pane.
  if (await page.locator('.workspace[data-details=true]').count()) await page.locator('.switch').click();
  await button(page, language === 'uk' ? 'Цитрусові' : 'Citrus').press('Enter');
  return button(page, lemon);
}

async function checkDraftLeaf(state, id) {
  const leaf = await draftLeaf(state);
  await expect(leaf).toHaveAttribute('data-id', id);
  await expect(leaf).toHaveAttribute('aria-pressed', 'true');
  await expect(state.page.locator('[data-ring][aria-pressed=true]')).toHaveCount(1);
}

async function checkProviders(surface, providers) {
  const available = Object.keys(providers).filter(name => providers[name]);
  await expect(surface.getByRole('button', { name: /GitHub|Google|Facebook/i }))
    .toHaveCount(available.length);
  for (const [name, enabled] of Object.entries(providers)) {
    const action = surface.getByRole('button', { name: new RegExp(name, 'i') });
    if (enabled) await expect(action).toBeVisible();
    else await expect(action).toHaveCount(0);
  }
}

async function guest(state, { mode, session, providers }, provider, header) {
  phase = 'guest';
  const { page, t, phone } = state;
  await visit(state, '/', mode);
  const sample = page.locator('[data-guest-journey]');
  await expect(sample.locator('canvas')).toHaveCount(3);
  await page.evaluate(() => document.fonts.ready);
  assert.ok(await page.evaluate(() => [...document.fonts].some(font => font.status === 'loaded')));
  const heading = sample.getByRole('heading', { level: 1, name: t.guestLanding.titles0 });
  await expect(heading).toHaveCSS('font-size', phone ? '27.3px' : '54.9px');
  phase = 'sign-in';
  const signIn = button(page, t.navbar.signin);
  await signIn.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toHaveCSS('background-color', 'rgb(251, 248, 241)');
  await checkProviders(dialog, providers);
  await page.keyboard.press('Tab');
  await expect(dialog.locator(':focus')).toHaveCSS('outline-width', '2px');
  await check(state);
  await page.keyboard.press('Escape');
  await expect(signIn).toBeFocused();
  phase = 'client-navigation';
  await button(page, t.guestLanding.start).click();
  await page.waitForURL('**/new-degustation');
  await expect(wheel(page)).toBeVisible();
  await expect(page.locator('style[data-n-href]').first()).toBeAttached();
  await check(state);
  phase = 'draft';
  const leaf = await draftLeaf(state);
  const id = await leaf.getAttribute('data-id');
  assert.ok(id);
  await leaf.press('Enter');
  const draft = () => page.evaluate(() => JSON.parse(localStorage.getItem('tea.drafts'))?.slots.guest?.[0]);
  await expect.poll(async () => Object.keys((await draft())?.picks || {}).length).toBe(1);
  const original = await draft();
  assert.ok(Object.hasOwn(original.picks, id));
  if (phone) await page.locator('.switch').click();
  await checkProviders(page.getByRole('group', { name: t.ui.keep }), providers);
  await visit(state, '/new-degustation', mode);
  await expect(wheel(page)).toBeVisible();
  await checkDraftLeaf(state, id);
  assert.deepEqual(await draft(), original);
  assert.ok(state.assets > 0);
  await check(state);

  // Simulate the provider round trip locally. The independent application
  // checks exercise real callback handling with a stubbed token exchange.
  phase = 'provider';
  if (header) await signIn.click();
  else if (phone) await page.locator('.switch').click();
  const surface = header ? dialog : page.getByRole('group', { name: t.ui.keep });
  await page.route('**/accounts/*/login/', route => {
    const request = route.request();
    const form = new URLSearchParams(request.postData());
    if (new URL(request.url()).pathname !== '/accounts/' + provider + '/login/' ||
        request.method() !== 'POST' || !form.get('csrfmiddlewaretoken') ||
        form.get('next') !== '/new-degustation') return route.abort();
    return route.fulfill({ status: 302, headers: {
      location: origin + '/new-degustation',
      'set-cookie': 'sessionid=' + session + '; Path=/; HttpOnly; Secure; SameSite=Lax',
    } });
  });
  await checkProviders(surface, providers);
  const action = surface.getByRole('button', { name: new RegExp(provider, 'i') });
  await expect(action).toBeVisible();
  await check(state);
  const [response] = await Promise.all([
    page.waitForResponse(r => r.url() === origin + '/new-degustation' && r.request().isNavigationRequest()),
    action.click(),
  ]);
  await documentResponse(state, response, mode, 200);
  await expect(button(page, t.navbar['profile-menu'])).toBeVisible();
  await checkDraftLeaf(state, id);
  await check(state);
  await state.context.close();
}

async function member(state, fixture, avatar) {
  phase = 'history';
  const { page, t, phone, context } = state;
  const { id, session, mode } = fixture;
  await context.addCookies([{ name: 'sessionid', value: session, url: origin, secure: true, httpOnly: true }]);
  // Keep the real same-origin request and cookies inside Chromium. Substitute
  // only the avatar URL in the fixture user's decoded session.
  await page.addInitScript(host => {
    const fetch = window.fetch;
    window.fetch = async (...args) => {
      const response = await fetch(...args);
      if (new URL(response.url).pathname !== '/api/v2/session/' || !response.ok) return response;
      const envelope = await response.json();
      envelope.data.user.image = 'https://' + host + '/fixture.png';
      return Response.json(envelope, { headers: response.headers });
    };
  }, avatar);
  await visit(state, '/', mode);
  await expect(page.getByRole('heading', { name: t.ui.tastings })).toBeVisible();
  const profile = button(page, t.navbar['profile-menu']);
  await expect.poll(() => profile.locator('img').evaluate(img => img.naturalWidth)).toBe(512);
  await profile.click();
  await expect(page.getByRole('menu')).toBeVisible();
  await check(state);
  await page.keyboard.press('Escape');
  await expect(profile).toBeFocused();
  phase = 'trash';
  await button(page, t.ui.viewTrash).click();
  await expect(page.getByText(t.ui.deletedTastings, { exact: true })).toBeVisible();
  await check(state);
  await page.keyboard.press('Escape');
  phase = 'collection';
  await button(page, t.ui.menu).click();
  await page.getByRole('link', { name: t.ui.myTeas }).click();
  await expect(page.getByRole('heading', { name: t.ui.myTeas })).toBeVisible();
  await check(state);
  await page.goBack();
  await expect(page.getByRole('heading', { name: t.ui.tastings })).toBeVisible();
  await check(state);
  phase = 'privacy';
  await page.locator('a[href="/tastings/' + id + '"]').first().click();
  await expect(wheel(page)).toBeVisible();
  if (phone) await page.locator('.switch').click();
  const privacy = button(page, t.ui.privacy);
  await privacy.click();
  const url = new URL(await page.getByRole('textbox', { name: t.ui.url }).inputValue());
  assert.ok(url.origin === origin && url.pathname.startsWith('/share/'));
  await check(state);
  await page.keyboard.press('Escape');
  await expect(privacy).toBeFocused();
  await check(state);
  await context.close();
  return url.pathname;
}

async function shared(state, path, mode) {
  phase = 'public';
  const { page, t } = state;
  await visit(state, path, mode);
  await expect(wheel(page)).toBeVisible();
  await expect(page.getByText('fixture-private-notes')).toHaveCount(0);
  await expect(button(page, t.ui.privacy)).toHaveCount(0);
  await check(state);
  for (const [tab, view] of [[t.profile.plan, '2d'], [t.profile.tower, '3d']]) {
    phase = view;
    await page.getByRole('tab', { name: tab }).click();
    await expect(page.locator('[data-ready="' + view + '"]')).toBeVisible();
    await expect(page.locator('canvas').first()).toBeVisible();
    await check(state);
  }
  phase = 'unavailable';
  await visit(state, '/share/missing', mode);
  await expect(page.getByText(t.ui.unavailable, { exact: true })).toBeVisible();
  await check(state);
  await state.context.close();
}

async function errors(browser, mode) {
  phase = 'errors';
  const state = await open(browser, 1440, 'en');
  for (const [path, status] of [['/missing-csp-page', 404], ['/csp-fixture/server-error', 500]]) {
    await visit(state, path, mode, status);
    await expect(state.page.getByRole('heading', { name: String(status) })).toHaveCSS('font-size', '24px');
    await expect(state.page.locator('main h2')).toBeVisible();
  }
  await check(state);
  state.nonce = null;
  assert.equal((await state.page.goto(origin + '/share/csp-failure/')).status(), 502);
  await expect(state.page.getByRole('heading', { name: /502/ })).toBeVisible();
  await check(state);
  await state.context.close();
}

async function matrix(browser, fixture, held) {
  const { mode } = fixture;
  if (held) {
    phase = 'previous-document';
    await button(held.page, held.t.guestLanding.start).click();
    await held.page.waitForURL('**/new-degustation');
    await expect(wheel(held.page)).toBeVisible();
    await check(held);
    await held.context.close();
  }
  phase = 'simultaneous';
  const first = await open(browser, 1440, 'en');
  const other = { ...first, page: await first.context.newPage() };
  // Both cold tabs load the complete asset set while other Compose projects
  // are building. Keep action, assertion and performance budgets independent.
  const initialLoad = { timeout: 30000 };
  const [policy] = await Promise.all([
    visit(first, '/', mode, 200, initialLoad),
    visit(other, '/', mode, 200, initialLoad),
  ]);
  await check(other);
  await other.page.close();
  phase = 'controls';
  await controls(browser, mode, policy, first.nonce);
  await errors(browser, mode);
  const enabled = Object.keys(fixture.providers).filter(name => fixture.providers[name]);
  assert.ok(enabled.length);
  let index = 0;
  for (const locale of ['en', 'ua']) {
    for (const width of [1440, 390]) {
      const provider = enabled[index % enabled.length];
      await guest(await open(browser, width, locale), fixture, provider, index % 2 === 0);
      const path = await member(await open(browser, width, locale), fixture, avatars[index++ % avatars.length]);
      await shared(await open(browser, width, locale, true), path, mode);
    }
  }
  await check(first);
  return first;
}

(async () => {
  let browser, held;
  try {
    for await (const line of createInterface({ input: process.stdin })) {
      const fixture = JSON.parse(line);
      browser ??= await chromium.launch({ args: [
        '--no-proxy-server', '--host-resolver-rules=MAP tea.example.test:443 127.0.0.1:' + fixture.port,
      ] });
      held = await matrix(browser, fixture, held);
      console.log('passed');
    }
    if (held) await check(held);
  } finally {
    await browser?.close();
  }
})().catch(error => {
  const kind = error.name === 'TimeoutError' ? 'timeout' : 'error';
  console.error('Browser check failed', phase, kind, error.stack?.match(/(?:privacy|csp)\.cjs:\d+:\d+/g));
  // The parent waits for a result before sending the next fixture. Release
  // stdin on failure so it sees EOF even while it still owns the write end.
  process.stdin.destroy();
  process.exitCode = 1;
});
