'use strict';
// Run from frontend with Node 24. Only a new disposable gateway can be targeted.
// Do not log user records, URLs, credentials or provider responses, even on failure.
const { randomUUID } = require('node:crypto');
const { createRequire } = require('node:module');
const { resolve } = require('node:path');
const { readFile } = require('node:fs/promises');
const { execFileSync } = require('node:child_process');
const { expectedChoices, checkRendered } = require('./free-wheel.cjs');
const local = createRequire(resolve('package.json'));
const { chromium, expect: baseExpect } = local('@playwright/test');
const expect = baseExpect.configure({ timeout: 20000 });
let origin;
const configurations = [
  ['en', 'en', 'Lemon', 'GitHub'],
  ['ua', 'uk', 'Лимон', 'Google'],
  ['cs', 'cs', 'Citron', 'Facebook'],
];
const citrus = { en: 'Citrus', ua: 'Цитрусові', cs: 'Citrusy' };
const seenAccounts = new Set();
const providerPath = /^\/accounts\/(github|google|facebook)\/login\/$/;
const publicPath = /^\/api\/v2\/public\/tastings\/[\w-]+\/$/;
const appPath =
  /^\/api\/v2\/(?:session|account(?:\/(?:terms|export))?|teas|tea-types|tastings(?:\/\d+(?:\/sharing)?)?|wheels\/(?:current|\d+))\/$/;
const payments =
  /(?:^|[\/._-])(?:billing|checkout|payments?|paywall|stripe|paypal|braintree|paddle|subscriptions?|commerce|donations?|invoices?)(?:$|[\/._-])/i;
const optional =
  /(?:^|[\/._-])(?:telemetry|analytics|tracking|collect|pixel|metrics|beacon|tagmanager|gtag|matomo|sentry|posthog|mixpanel|plausible|hotjar|clarity|advertising|ads)(?:$|[\/._-])/i;
const button = (root, name) => root.getByRole('button', { name, exact: true });
const text = (root, name) => root.getByText(name, { exact: true });
const languagePath = (code) => './src/shared/i18n/locales/' + code + '.json';
const verify = (condition, description) => {
  if (!condition) throw Error(description);
};
const pathOf = (req) => new URL(req.url()).pathname;
let stage;
function report(label, fields = {}) {
  console.log(JSON.stringify({ event: label, ...fields }));
}

async function watch(context, stats, visitor = false) {
  context.on('request', (req) => {
    const url = new URL(req.url());
    if (!['https:', 'http:'].includes(url.protocol)) return;
    stats.http++;
    if (url.origin !== origin) stats.thirdParty++;
    if (payments.test(url.pathname)) stats.payment++;
    if (optional.test(url.pathname) || req.resourceType() === 'ping') stats.tracking++;
    if (!url.pathname.startsWith('/api/')) return;
    if (visitor && !publicPath.test(url.pathname)) stats.guestPrivate++;
    if (!appPath.test(url.pathname) && !publicPath.test(url.pathname)) stats.unexpectedApi++;
    if (req.method() === 'POST' && url.pathname === '/api/v2/account/terms/') stats.registrations++;
    if (req.method() === 'POST' && url.pathname === '/api/v2/tastings/') stats.saves++;
    if (req.method() === 'GET' && url.pathname === '/api/v2/account/export/') stats.exports++;
    if (req.method() === 'DELETE' && url.pathname === '/api/v2/account/') stats.deletes++;
  });
  context.on('response', (response) => {
    if (response.status() >= 500) stats.serverErrors++;
  });
  await context.routeWebSocket('**/*', (ws) => {
    const url = new URL(ws.url());
    if (url.host !== new URL(origin).host || url.protocol !== 'ws:') {
      stats.thirdParty++;
      return ws.close();
    }
    if (!url.pathname.startsWith('/_next/')) {
      stats.tracking++;
      return ws.close();
    }
    ws.connectToServer();
  });
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (!['https:', 'http:'].includes(url.protocol)) return route.continue();
    if (url.origin !== origin || payments.test(url.pathname) || optional.test(url.pathname))
      return route.abort('blockedbyclient');
    return route.continue();
  });
}

async function memberProvider(page, provider, flow) {
  await page.route('**/accounts/*/login/', async (route) => {
    try {
      const request = route.request();
      const url = new URL(request.url());
      const post = new URLSearchParams(request.postData());
      verify(
        url.origin === origin &&
          providerPath.test(url.pathname) &&
          url.pathname === '/accounts/' + provider.toLowerCase() + '/login/',
        'Unexpected provider target',
      );
      verify(
        request.method() === 'POST' && post.get('csrfmiddlewaretoken'),
        'Provider POST lacks a CSRF token',
      );
      const purpose = post.get('purpose') || 'register';
      verify(purpose === ['register', 'export', 'delete'][flow.length], 'Unexpected provider purpose');
      verify(
        post.get('next') === (purpose === 'register' ? '/new-degustation' : '/account'),
        'Unexpected return path',
      );
      // Stop at the local 302. Send a fixture response to the actual local callback.
      const res = await route.fetch({ maxRedirects: 0 });
      verify(res.status() === 302, 'Expected provider redirect');
      const providerUrl = new URL(res.headers().location);
      const state = providerUrl.searchParams.get('state');
      const callback = new URL(providerUrl.searchParams.get('redirect_uri'));
      verify(
        state &&
          callback.origin === origin &&
          callback.pathname === '/accounts/' + provider.toLowerCase() + '/login/callback/',
        'Unexpected callback',
      );
      callback.searchParams.set('state', state);
      callback.searchParams.set('code', 'fixture');
      flow.push(purpose);
      await route.fulfill({ status: 302, headers: { location: callback.href } });
    } catch {
      flow.push('invalid');
      report('provider-failure', stage);
      await route.abort();
    }
  });
}

async function checkStorage(page) {
  const keys = await page.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)]);
  const cookies = await page.context().cookies();
  const names = [...keys, ...cookies.map((c) => c.name)];
  verify(
    !names.some((k) => payments.test(k) || optional.test(k) || /^(_ga|_gid|_fbp|_gcl|mp_)/i.test(k)),
    'Unexpected optional storage',
  );
}

// Compact Shino shows one family's read-only labels at a time. Compare each
// position with the saved leaf ID and the selected state of that ID.
async function checkPhoneFamilies(page, draft, locale) {
  const families = draft.wheel.root.children;
  const buttons = page.locator('[data-tier=family][role=button]');
  const picks = page.locator('[data-picked]');
  await expect(buttons).toHaveCount(families.length);
  for (const [index, family] of families.entries()) {
    await buttons.nth(index).press('Enter');
    const choices = family.children.flatMap((group) => group.children);
    await expect(picks).toHaveText(choices.map((choice) => choice[locale]));
    const selected = await picks.evaluateAll((items) => items.map((item) => item.dataset.picked));
    expect(selected).toEqual(choices.map((choice) => String(Object.hasOwn(draft.picks, choice.id))));
  }
  await expect(page.locator('[data-list-note], [data-ring]')).toHaveCount(0);
}

async function journey(browser, [locale, htmlLang, lemon, provider], viewport, source) {
  const { ui, navbar, registration, memberAccount: account } = local(languagePath(locale));
  const phone = viewport.width === 390;
  const options = {
    baseURL: origin,
    viewport,
    hasTouch: phone,
    acceptDownloads: true,
    serviceWorkers: 'block',
  };
  const ctx = await browser.newContext(options);
  const guest = await browser.newContext(options);
  const stats = {
    http: 0,
    registrations: 0,
    saves: 0,
    exports: 0,
    deletes: 0,
    thirdParty: 0,
    payment: 0,
    tracking: 0,
    guestPrivate: 0,
    unexpectedApi: 0,
    serverErrors: 0,
  };
  const flow = [];
  const id = { locale, viewport: viewport.width + 'x' + viewport.height, source, provider };
  const step = (value) => {
    stage = { ...id, step: value };
  };
  const note = 'Local owner-only note';
  const tea = 'Free ' + locale + ' ' + viewport.width + ' ' + source;
  try {
    await watch(ctx, stats);
    await watch(guest, stats, true);
    for (const c of [ctx, guest])
      await c.addInitScript((lang) => localStorage.setItem('tea.language', lang), locale);
    const page = await ctx.newPage();
    const publicPage = await guest.newPage();
    await memberProvider(page, provider, flow);
    page.setDefaultTimeout(20000);
    publicPage.setDefaultTimeout(20000);
    step('guest draft');
    await page.goto('/new-degustation');
    await expect(page.locator('html')).toHaveAttribute('lang', htmlLang);
    const artwork = await page.locator('svg[data-aroma-wheel]').getAttribute('data-artwork');
    const compact = phone && artwork === 'shino';
    if (compact) await button(page, citrus[locale]).tap();
    const choice = compact ? button(page, lemon) : page.getByLabel(lemon, { exact: true });
    const lemonId = await choice.getAttribute('data-id');
    if (compact) await choice.tap();
    else await choice.press('Enter');
    const slots = () => page.evaluate(() => JSON.parse(localStorage.getItem('tea.drafts'))?.slots);
    await expect.poll(async () => Object.keys((await slots())?.guest?.[0]?.picks || {}).length).toBe(1);
    const draft = (await slots()).guest[0];
    verify(lemonId && Object.hasOwn(draft.picks, lemonId), 'Wrong draft selection');
    step('provider and registration');
    if (source === 'header') await button(page, navbar.signin).click();
    else if (phone) await page.locator('.switch').click();
    const choose =
      source === 'header' ? page.getByRole('dialog') : page.getByRole('group', { name: ui.keep });
    await button(choose, ui.provider.replace('{{provider}}', provider)).click();
    const join = button(page, registration.join);
    await expect(join).toBeVisible();
    await expect(join).toBeDisabled();
    const consent = page.getByRole('checkbox', { name: registration.agree, exact: true });
    await expect(consent).not.toBeChecked();
    await consent.check();
    await expect(join).toBeEnabled();
    await join.click();
    await expect(button(page, navbar['profile-menu'])).toBeVisible();
    verify(
      stats.registrations === 1 && stats.saves === 0,
      'Fresh registration and no automatic save required',
    );
    await expect
      .poll(
        async () =>
          Object.values((await slots()) || {})
            .flat()
            .find((item) => item.id === draft.id)?.owner || 'guest',
      )
      .not.toBe('guest');
    const claimed = Object.values(await slots())
      .flat()
      .find((item) => item.id === draft.id);
    verify(
      claimed &&
        claimed.owner !== 'guest' &&
        JSON.stringify(claimed.picks) === JSON.stringify(draft.picks),
      'Original guest draft not claimed',
    );
    step('save tasting');
    await page.locator('#tea-choice').waitFor({ state: 'attached' });
    if (phone && !(await page.locator('#tea-choice').isVisible())) {
      await page.locator('.switch').click();
    }
    await text(page, ui.newTea).click();
    await page.getByLabel(ui.teaName, { exact: true }).fill(tea);
    await page.getByLabel(ui.teaType).selectOption({ index: 1 });
    await page.getByLabel(ui.notes, { exact: true }).fill(note);
    await button(page, ui.saveTasting).click();
    await page.waitForURL(/\?saved=/);
    verify(stats.saves === 1, 'Expected one tasting save');
    step('history');
    const row = page.getByRole('link', { name: tea, exact: true });
    await expect(row).toBeVisible();
    const [detail] = await Promise.all([
      page.waitForResponse(
        (r) => r.request().method() === 'GET' && /^\/api\/v2\/tastings\/\d+\/$/.test(pathOf(r)),
      ),
      row.click(),
    ]);
    const { data: saved } = await detail.json();
    await page.waitForURL(/\/tastings\/\d+$/);
    step('link creation with private notes hidden');
    const privacy = button(page, ui.privacy);
    if (phone) {
      await page.locator('svg[data-aroma-wheel]').waitFor({ state: 'attached' });
      if (!(await privacy.isVisible())) await page.locator('.switch').click();
    }
    await privacy.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('checkbox', { name: ui.includeNotes })).not.toBeChecked();
    await button(dialog, ui.getLink).click();
    const url = new URL(await dialog.getByLabel(ui.url).inputValue());
    verify(
      url.origin === origin && /^\/share\/[\w-]+$/.test(url.pathname),
      'Unexpected public share target',
    );
    await button(dialog, ui.close).click();
    await expect(dialog).toHaveCount(0);
    step('anonymous public result');
    const publicRead = () => publicPage.waitForResponse((r) => publicPath.test(pathOf(r)));
    const publicBefore = publicRead();
    const doc = await publicPage.goto(url.href);
    verify(
      doc.headers()['referrer-policy'] === 'no-referrer',
      'Public page missing referrer protection',
    );
    const available = await publicBefore;
    verify(available.status() === 200, 'Guest result was not public');
    const publicBody = await available.json();
    verify(
      publicBody.data.tea.name === tea &&
        !publicBody.data.notes &&
        !JSON.stringify(publicBody).includes(note),
      'Private notes leaked or wrong result',
    );
    await expect(publicPage.locator('html')).toHaveAttribute('lang', htmlLang);
    step('saved edition and selections');
    const choices = expectedChoices(draft, saved, publicBody.data);
    await expect(publicPage.locator('svg[data-aroma-wheel]')).toHaveAttribute(
      'data-artwork',
      artwork,
    );
    if (compact) {
      step('read-only phone family lists');
      await checkPhoneFamilies(publicPage, draft, locale);
    } else {
      const marks = publicPage.locator('[data-ring]');
      await expect(marks).toHaveCount(choices.length);
      checkRendered(
        choices,
        await marks.evaluateAll((elements) =>
          elements.map(({ dataset: { id, ring, selected } }) => ({ id, ring, selected })),
        ),
      );
    }
    const title = publicPage.getByRole('heading', { name: tea, exact: true });
    if (phone && !(await title.isVisible())) await publicPage.locator('.switch').click();
    await expect(title).toBeVisible();
    await expect(text(publicPage, note)).toHaveCount(0);
    step('open account through navigation');
    await page.bringToFront();
    await button(page, navbar['profile-menu']).click();
    await page.getByRole('menuitem', { name: account.title, exact: true }).click();
    await expect(page).toHaveURL('/account');
    await expect(page.locator('main dl')).toContainText(provider);
    step('verify export');
    await button(page, account.verifyExport).click();
    await expect(button(page, account.export)).toBeVisible();
    verify(stats.exports === 0 && stats.deletes === 0, 'Unexpected automatic action on export callback');
    step('JSON attachment');
    const download = page.waitForEvent('download');
    await button(page, account.export).click();
    const file = await download;
    verify(file.suggestedFilename() === 'account.json', 'Wrong attachment name');
    const content = await readFile(await file.path(), 'utf8');
    const data = JSON.parse(content);
    await file.delete();
    verify(
      data.schema_version === 1 &&
        data.account.id === claimed.owner &&
        !seenAccounts.has(data.account.id),
      'Export did not match a newly registered owner',
    );
    seenAccounts.add(data.account.id);
    verify(data.terms.length === 1 && data.terms[0].locale === locale, 'Wrong consent locale');
    verify(
      data.teas.length === 1 &&
        data.teas[0].name === tea &&
        data.tastings.length === 1 &&
        data.tastings[0].notes === note &&
        data.tastings[0].draft_id === draft.id,
      'Wrong export contents',
    );
    verify(
      data.grants.length === 1 &&
        data.grants[0].include_notes === false &&
        !content.includes(url.pathname.slice(7)) &&
        !('_actions' in data) &&
        !('_links' in data),
      'Export disclosed controls or a share URL',
    );
    step('verify deletion and confirm');
    await button(page, account.verifyDelete).click();
    const erase = button(page, account.delete);
    await expect(erase).toBeVisible();
    await expect(dialog).toHaveCount(0);
    verify(
      stats.exports === 1 && stats.deletes === 0,
      'Unexpected automatic action on deletion callback',
    );
    await erase.click();
    await expect(button(dialog, ui.cancel)).toBeFocused();
    const deletion = page.waitForResponse(
      (r) => pathOf(r) === '/api/v2/account/' && r.request().method() === 'DELETE',
    );
    await button(dialog, account.confirm).click();
    verify((await deletion).status() === 204, 'Erasure was not acknowledged');
    await expect(button(page, navbar.signin)).toBeVisible();
    await expect(text(page, account.erased)).toBeVisible();
    step('anonymous link revoked');
    const publicAfter = publicRead();
    await publicPage.reload();
    verify((await publicAfter).status() === 404, 'Deleted result remained public');
    await expect(text(publicPage, ui.unavailable)).toBeVisible();
    await expect(title).toHaveCount(0);
    await expect(
      publicPage.locator('[data-aroma-wheel], [data-ring], [data-picked]'),
    ).toHaveCount(0);
    step('traffic and storage checks');
    await checkStorage(page);
    await checkStorage(publicPage);
    verify(
      flow.join(',') === 'register,export,delete' && stats.deletes === 1,
      'Unexpected verification sequence',
    );
    for (const key of [
      'thirdParty',
      'payment',
      'tracking',
      'guestPrivate',
      'unexpectedApi',
      'serverErrors',
    ])
      verify(stats[key] === 0, 'Unexpected requests ' + key);
    report('pass', { ...id, ...stats, anonymous: [200, 404], erasure: 204, privateNotesHidden: true });
  } finally {
    await guest.close();
    await ctx.close();
  }
}

async function verifyJourney() {
  const { compose, waitForGateway } = await import('../../frontend/verification/api/stack.mjs');
  const project = 'tea-api-' + randomUUID().replaceAll('-', '');
  stage = { step: 'disposable gateway' };
  try {
    await compose(project, ['up', '-d', '--build'], { timeout: 600000 });
    stage = { step: 'API readiness' };
    origin = 'http://127.0.0.1:' + (await waitForGateway(project, AbortSignal.timeout(90000)));
    // API readiness may precede the first Next.js compilation.
    stage = { step: 'homepage readiness' };
    await expect
      .poll(
        async () => {
          const home = await fetch(origin + '/', {
            redirect: 'error',
            signal: AbortSignal.timeout(60000),
          });
          await home.body?.cancel();
          return home.status;
        },
        { timeout: 90000, intervals: [1000] },
      )
      .toBe(200);
    stage = { step: 'browser startup' };
    const head = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    report('start', { head, node: process.version, mockOAuth: true, at: new Date().toISOString() });
    const browser = await chromium.launch({
      args: [
        '--disable-background-networking',
        '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1',
      ],
    });
    try {
      for (const viewport of [
        { width: 390, height: 844 },
        { width: 1440, height: 900 },
      ]) {
        for (const row of configurations) {
          for (const source of ['header', 'details']) {
            await journey(browser, row, viewport, source);
          }
        }
      }
      verify(seenAccounts.size === 12, 'Expected twelve independent registrations');
      stage = { step: 'disposable cleanup' };
    } finally {
      await browser.close();
    }
  } finally {
    await compose(project, ['down', '--volumes', '--remove-orphans', '--rmi', 'local']);
  }
  report('complete', { journeys: seenAccounts.size, at: new Date().toISOString() });
}
verifyJourney().catch(() => {
  report('failed', stage);
  process.exitCode = 1;
});
