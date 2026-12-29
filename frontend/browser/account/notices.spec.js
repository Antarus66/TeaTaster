const { test, expect } = require('#browser/shared/api/traffic.js');
const { login } = require('#browser/shared/login.js');

test('provider messages stay out of device storage and logout drops the session', async ({
  page,
}) => {
  test.skip(!process.env.MOCK_OAUTH);

  const keys = async () => (await page.context().cookies()).map((item) => item.name).sort();
  await page.goto('/share/token-test');
  await expect(page.locator('footer')).toBeVisible();
  expect(await keys()).toEqual([]);
  await page.goto('/');
  await login(page);
  expect(await keys()).toEqual(['csrftoken', 'sessionid']);
  await page.getByLabel('Profile menu').click();
  await page.getByText('Sign out').click();
  await expect(page.getByText('Sign in', { exact: true })).toBeVisible();
  expect(await keys()).toEqual(['csrftoken']);
});

test('twelve anonymous documents keep exact language, version and no session or drafts', async ({
  page,
}) => {
  const session = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.includes('/api/')) session.push(request.method());
  });
  await page.addInitScript(() => {
    window.siteStorage = [];

    for (const operation of ['getItem', 'setItem', 'removeItem']) {
      const original = Storage.prototype[operation];
      Storage.prototype[operation] = function (key, ...args) {
        if (key.startsWith('tea.')) window.siteStorage.push(key);

        return original.call(this, key, ...args);
      };
    }
  });

  for (const language of ['en', 'uk', 'cs']) {
    for (const kind of ['legal', 'privacy', 'terms', 'cookies']) {
      await page.goto('/' + kind + '?lang=' + language + '&version=1.0.0');
      const document = page.locator('article');
      await expect(document).toHaveAttribute('lang', language);
      await expect(document).toContainText('v1.0.0');
      await expect(document.locator('time')).toHaveAttribute('datetime', '2026-12-26T00:00:00Z');
      await expect(page.locator('footer a')).toHaveCount(4);
      const keys = await page.evaluate(() => window.siteStorage);
      expect(keys).toEqual([]);
    }
  }

  await page.goto('/privacy?lang=en&version=1.0.0');
  await page.getByLabel('Switch language').click();
  await page.getByRole('menuitem', { name: 'Українська' }).click();
  await expect(page.locator('article')).toHaveAttribute('lang', 'uk');
  await expect(page).toHaveURL(/lang=uk&version=1\.0\.0/);
  await page.goto('/terms?version=missing');
  await expect(page.locator('main').getByRole('alert')).toBeVisible();
  await expect(page.locator('article')).toHaveCount(0);
  await page.goto('/terms?lang=de');
  await expect(page.locator('main').getByRole('alert')).toBeVisible();
  expect(session).toEqual([]);
});

test('deletion instructions are public without a session or an action', async ({ page }) => {
  const unexpected = [];
  page.on('request', (request) => {
    const url = new URL(request.url());

    if (
      request.method() !== 'GET' ||
      url.pathname.startsWith('/api/') ||
      url.pathname.startsWith('/accounts/')
    ) {
      unexpected.push(request.method());
    }
  });

  for (const [query, language, wording] of [
    ['', 'en', /erase/i],
    ['?lang=uk', 'uk', /видалити/iu],
    ['?lang=cs', 'cs', /výmaz/iu],
  ]) {
    const response = await page.goto('/privacy' + query + '#data-deletion');
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain('id="data-deletion"');
    const target = page.locator('#data-deletion');
    await expect(page.getByRole('article')).toHaveAttribute('lang', language);
    await expect(target).toBeInViewport();
    await expect(target).toContainText(wording);
    await expect(target).toContainText(/[^ ]+@[^ ]+/);
    expect(await page.context().cookies()).toEqual([]);
  }

  expect(unexpected).toEqual([]);
});

test('both sign-in surfaces keep a private tasting when a notice closes', async ({ page }) => {
  await page.goto('/new-degustation');
  await page.getByLabel('Lemon', { exact: true }).press('Enter');
  const draft = async () => page.evaluate(() => localStorage.getItem('tea.drafts'));
  await expect
    .poll(async () => Object.keys(JSON.parse(await draft()).slots.guest[0].picks))
    .toHaveLength(1);
  const before = await draft();
  const details = page.getByRole('group', { name: 'Sign in to keep your history' });
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  const chooser = page.getByRole('dialog', { name: 'Sign in', exact: true });

  for (const scope of [chooser, details]) {
    const link = scope.getByRole('link', { name: 'Privacy', exact: true });
    await expect(link).toBeVisible();
    const order = await scope
      .locator('a,button')
      .evaluateAll((elements) =>
        elements.map((node) => node.getAttribute('aria-label') || node.textContent),
      );
    expect(order.indexOf('Privacy')).toBeLessThan(order.indexOf('Sign in with Google'));
    await link.focus();
    await page.keyboard.press('Enter');
    const modal = page.getByRole('dialog', { name: 'Privacy policy' });
    await expect(modal).toBeVisible();
    await expect(modal.locator('#data-deletion')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();
    await expect(link).toBeFocused();
    await expect(page).toHaveURL(/new-degustation/);
    expect(await draft()).toBe(before);

    if (scope === chooser) await chooser.getByRole('button', { name: 'Close' }).click();
  }
});

test('all four drawer notices restore focus, scroll and the edited tasting', async ({ page }) => {
  await page.goto('/new-degustation');
  const lemon = page.locator('[data-ring="outer"][aria-label="Lemon"]');
  await lemon.press('Enter');
  await expect(lemon).toHaveAttribute('aria-pressed', 'true');
  await page.setViewportSize({ width: 320, height: 300 });
  const trigger = page.getByRole('button', { name: 'Open menu' });
  await trigger.press('Enter');
  const drawer = page.locator('.drawer');
  const links = drawer.locator('nav > :last-child a');
  await expect(links).toHaveText(['Operator', 'Privacy', 'Terms of use', 'Cookies']);
  const kinds = ['legal', 'privacy', 'terms', 'cookies'];
  const scroll = () => drawer.evaluate((element) => element.scrollTop);

  for (const [index, kind] of kinds.entries()) {
    const link = links.nth(index);
    await expect(link).toHaveAttribute('href', new RegExp('^/' + kind + '\\?lang=en&version='));
    await link.focus();
    const before = await scroll();
    await page.keyboard.press('Enter');
    const reader = page.getByRole('dialog').filter({ has: page.getByRole('article') });
    await expect(reader.locator('article')).toHaveAttribute('lang', 'en');
    await page.keyboard.press('Escape');
    await expect(reader).toBeHidden();
    await expect(drawer.getByRole('navigation')).toBeVisible();
    await expect(link).toBeFocused();
    expect(await scroll()).toBe(before);
  }

  expect(await scroll()).toBeGreaterThan(0);
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(page).toHaveURL(/new-degustation/);
  await expect(page.getByRole('button', { name: 'Remove Lemon', exact: true })).toBeVisible();
});

test('a public notice transmits no tasting identifier and protects its referrer', async ({
  page,
}) => {
  await page.goto('/share/token-test');
  const footer = page.locator('footer');
  await expect(footer).toContainText('Anyone with the link');
  const link = footer.getByRole('link', { name: 'Privacy' });
  await expect(link).toHaveAttribute('referrerpolicy', 'no-referrer');
  await expect(link).toHaveAttribute('href', /^\/privacy\?lang=en&version=[\d.]+$/);
  await link.click();
  const modal = page.getByRole('dialog', { name: 'Privacy policy' });
  await expect(modal).toBeVisible();
  await expect(modal).not.toContainText('token-test');
  await modal.getByRole('button', { name: 'Close' }).click();
  await expect(link).toBeFocused();
  await expect(page).toHaveURL(/share\/token-test/);
});
