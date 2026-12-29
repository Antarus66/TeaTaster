const { pattern, endpoint } = require('#browser/shared/api/protocol.js');
const { respond, reject } = require('#browser/shared/api/mocks.js');
const { read } = require('#browser/shared/fixture.js');
const { test, expect } = require('#browser/shared/api/traffic.js');

const active = (page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('tea.drafts'))?.slots.guest?.[0]);

async function pick(page) {
  // The URL can change while the home preview still exposes its own Lemon button.
  const lemon = page.getByRole('tabpanel').locator('[data-ring=outer][aria-label=Lemon]');

  await expect(lemon).toBeVisible();
  await lemon.press('Enter');
}

test('guarded Start, direct resume and failed initialization', async ({ page }) => {
  await page.goto('/');
  const start = page.getByText('Start a degustation');
  const before = Date.now();
  await start.click();
  await page.waitForURL(/new-degustation/);
  await pick(page);
  await expect.poll(async () => Object.keys((await active(page)).picks).length).toBe(1);
  const original = await active(page);
  expect(Date.parse(original.started)).toBeGreaterThanOrEqual(before);
  await page.reload();
  await expect(page.locator('[data-ring][aria-pressed=true]')).toHaveCount(1);
  expect(await active(page)).toEqual(original);
  await page.goto('/');
  await start.click();
  const prompt = page.getByRole('dialog', { name: 'Continue the current tasting?' });
  const close = prompt.getByRole('button', { name: 'Close' });
  await expect(close).toBeFocused();
  await close.click();
  await expect(prompt).toBeHidden();
  await expect(start).toBeFocused();
  expect(await active(page)).toEqual(original);
  await start.press('Enter');
  await expect(close).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(prompt.getByRole('button', { name: 'Resume' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-ring][aria-pressed=true]')).toHaveCount(1);
  await page.goto('/');
  await page.route(pattern('wheels/current/'), (r) => r.abort());
  await start.click();
  await page.getByText('Discard and start new').click();
  await expect(page.getByText(/Unable to start/)).toBeVisible();
  expect(await active(page)).toEqual(original);
  await page.unroute(pattern('wheels/current/'));
  await page.reload();
  await start.click();
  await page.getByText('Discard and start new').click();
  await page.waitForURL(/new-degustation/);
  await expect(page.locator('[data-ring]')).toHaveCount(128);
  expect((await active(page)).id).not.toBe(original.id);
});

const { login } = require('#browser/shared/login.js');

test('cancel, claim, switch accounts and resolve guest collision', async ({ page }) => {
  test.skip(!process.env.MOCK_OAUTH);

  const logout = async () => {
    await page.getByLabel('Profile menu').click();
    await page.getByText('Sign out').click();
    await expect(page.getByText('Sign in', { exact: true })).toBeVisible();
  };
  await page.goto('/new-degustation');
  await pick(page);
  await login(page, 'github', true);
  await page
    .getByRole('dialog', { name: 'Sign in' })
    .getByRole('button', { name: 'Close' })
    .click();
  await page.getByText('Resume').click();
  await expect(page.locator('[data-ring][aria-pressed=true]')).toHaveCount(1);
  await login(page);
  await expect(page.locator('[data-ring][aria-pressed=true]')).toHaveCount(1);
  expect(await active(page)).toBeUndefined();
  await logout();
  await login(page, 'google');
  await page.goto('/new-degustation');
  await expect(page.locator('[data-ring]')).toHaveCount(128);
  await expect(page.locator('[data-ring][aria-pressed=true]')).toHaveCount(0);
  await logout();
  await page.goto('/new-degustation');
  await page.getByLabel('Raspberry').press('Enter');
  await login(page);
  await expect(page.getByText(/Choose a tasting/)).toBeVisible();
  expect(await active(page)).toBeUndefined();
  await page.getByText(/Keep account/).click();
  await expect(page.locator('[data-ring][aria-pressed=true]')).toHaveText('Lemon');
});

test('offline navigation and local recovery without posting', async ({ page, context }) => {
  let posts = 0;
  page.on('request', (req) => {
    if (req.url().includes('tastings/') && req.method() === 'POST') posts++;
  });
  await page.goto('/new-degustation');
  await expect(page.locator('[data-ring]')).toHaveCount(128);
  await context.setOffline(true);
  await page.getByLabel('Bright fruit', { exact: true }).dispatchEvent('click');
  await pick(page);
  await page.getByLabel('Remove Lemon').click();
  await pick(page);
  await expect.poll(async () => Object.keys((await active(page)).picks).length).toBe(1);
  await page.getByRole('button', { name: 'Sign in with Google' }).click();
  const footer = page.getByRole('group', { name: 'Sign in to keep your history' });
  await expect(footer.getByRole('alert')).toHaveText('Sign-in requires a connection.');
  await context.setOffline(false);
  await page.reload();
  await expect(page.locator('[data-ring][aria-pressed=true]')).toHaveText('Lemon');
  expect(posts).toBe(0);
});

test('write failure keeps picks for retry', async ({ page }) => {
  await page.goto('/new-degustation');
  await expect(page.locator('[data-ring]')).toHaveCount(128);
  await page.evaluate(() => {
    window.original = Storage.prototype.setItem;
    Storage.prototype.setItem = () => {
      throw Error('quota');
    };
  });
  await pick(page);
  await expect(page.getByText(/Could not save locally/)).toBeVisible();
  await expect(page.locator('[data-ring][aria-pressed=true]')).toHaveCount(1);
  await page.evaluate(() => {
    Storage.prototype.setItem = window.original;
  });
  await page.getByText('Retry', { exact: true }).click();
  await expect.poll(async () => Object.keys((await active(page)).picks).length).toBe(1);
});

test('an immediate reload keeps the last visible selection', async ({ page }) => {
  await page.goto('/new-degustation');
  await expect(page.locator('[data-ring]')).toHaveCount(128);
  await page.evaluate(() => {
    void navigator.locks.request('tea.drafts', () => new Promise((r) => setTimeout(r, 150)));
  });
  await pick(page);
  await expect(page.locator('[data-ring][aria-pressed=true]')).toHaveCount(1);
  await page.reload();
  await expect(page.locator('[data-ring][aria-pressed=true]')).toHaveCount(1);
});

test('sign out hides account picks in another open tab', async ({ page, context }) => {
  test.skip(!process.env.MOCK_OAUTH);

  await page.goto('/new-degustation');
  await login(page);
  await pick(page);
  await expect(page.locator('[data-ring][aria-pressed=true]')).toHaveCount(1);
  const second = await context.newPage();
  await second.goto('/');
  await second.getByLabel('Profile menu').click();
  await second.getByText('Sign out').click();
  await expect(page.getByText('Sign in', { exact: true })).toBeVisible();
  await expect(page.locator('[data-ring][aria-pressed=true]')).toHaveCount(0);
  await second.close();
});

test('a stale tab cannot overwrite a newer revision', async ({ page, context }) => {
  await page.goto('/new-degustation');
  await expect(page.locator('[data-ring]')).toHaveCount(128);
  const second = await context.newPage();
  await second.addInitScript(() =>
    window.addEventListener('storage', (e) => e.stopImmediatePropagation(), true),
  );
  await second.goto('/new-degustation');
  await expect(second.locator('[data-ring]')).toHaveCount(128);
  await pick(page);
  await expect(page.locator('[data-ring][aria-pressed=true]')).toHaveCount(1);
  await second.getByLabel('Raspberry').press('Enter');
  await expect(second.getByText(/Changed in another tab/)).toBeVisible();
  await second.getByText('Reload saved').click();
  await expect(second.locator('[data-ring][aria-pressed=true]')).toHaveText('Lemon');
  await second.close();
});

test('preview exploration, duplicate activation, resume, stale preview and replacement', async ({
  page,
}) => {
  await page.goto('/');
  const lemon = page.getByLabel('Lemon', { exact: true });
  await lemon.focus();
  await expect(page.locator('.hint')).toContainText('Lemon');
  expect(await active(page)).toBeFalsy();
  const before = Date.now();
  await lemon.evaluate((el) => {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
  await page.waitForURL(/new-degustation/);
  const old = await active(page);
  expect(Date.parse(old.started)).toBeGreaterThanOrEqual(before);
  expect(Object.keys(old.picks)).toHaveLength(1);
  await page.reload();
  await expect(lemon).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/');
  const fresh = page.locator('[data-ring=outer][aria-label=Rose]');
  await fresh.press('Enter');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  expect(await active(page)).toEqual(old);
  await fresh.press('Enter');
  await page.getByRole('dialog').getByText('Resume').click();
  await page.waitForURL(/new-degustation/);
  expect(await active(page)).toEqual(old);
  await page.goto('/');
  await fresh.press('Enter');
  await page.route(pattern('wheels/current/'), (r) =>
    respond(r, {
      ...old.wheel,
      root: {
        ...old.wheel.root,
        children: old.wheel.root.children.filter(
          (family) =>
            !family.children.some((group) => group.children.some((item) => item.en === 'Rose')),
        ),
      },
    }),
  );
  await page.getByText('Discard and start new').click();
  await expect(page.locator('.notice')).toContainText('Unable to start');
  expect(await active(page)).toEqual(old);
  await page.unroute(pattern('wheels/current/'));
  await page.reload();
  await page
    .locator('[data-ring=outer]')
    .and(page.getByLabel('Jasmine', { exact: true }))
    .press('Enter');
  await page.getByText('Discard and start new').click();
  await page.waitForURL(/new-degustation/);
  await expect(page.locator('[data-selected=true]')).toHaveText('Jasmine');
  expect((await active(page)).id).not.toEqual(old.id);
});

test('only successful sign-out clears opted-in work and reports blocked removal', async ({
  page,
}) => {
  test.skip(!process.env.MOCK_OAUTH);

  await page.goto('/');
  await login(page);
  await page.goto('/new-degustation');
  await pick(page);
  await page.goto('/');
  const slot = () =>
    page.evaluate(() => {
      const data = JSON.parse(localStorage.getItem('tea.drafts'));
      return Object.values(data.slots).flat().length;
    });
  const logout = async () => {
    await page.getByLabel('Profile menu').click();
    await page.getByText('Sign out').click();
  };
  await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('tea.drafts'));
    const owner = Object.keys(data.slots).find((k) => k !== 'guest');
    data.clearOnExit = { [owner]: true };
    localStorage.setItem('tea.drafts', JSON.stringify(data));
  });
  const target = 'session/';
  const method = 'DELETE';
  const unavailable = (route) =>
    route.request().method() === method ? reject(route, 503) : route.fallback();
  await page.route(pattern(target), unavailable);
  const rejection = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === endpoint(target) &&
      response.request().method() === method,
  );
  await logout();
  expect((await rejection).status()).toBe(503);
  expect(await slot()).toBe(1);
  await page.unroute(pattern(target), unavailable);
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'tea.drafts') throw Error('blocked');

      original.call(this, key, value);
    };
  });
  await logout();
  await expect(page.getByText(/Could not verify local cleanup/)).toBeVisible();
  expect(await slot()).toBe(1);
  await expect(page.getByText('Resume', { exact: true })).toHaveCount(0);
  await page.reload();
  await login(page);
  await expect(page.getByText('Resume', { exact: true })).toBeVisible();
  await logout();
  await expect(page.getByText('Sign in', { exact: true })).toBeVisible();
  expect(await slot()).toBe(0);
});

async function guestSettings(page) {
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page.getByRole('link', { name: 'Settings', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  return page.getByRole('main');
}

test('guest draft controls work offline without a saved result', async ({ page, context }) => {
  await page.goto('/new-degustation');
  await pick(page);
  await expect.poll(async () => Object.keys((await active(page)).picks)).toHaveLength(1);
  await page.goto('/');
  await expect(page.getByText('Resume', { exact: true })).toBeVisible();
  await context.setOffline(true);
  const settings = await guestSettings(page);
  await expect(settings.getByRole('heading', { name: 'Settings' })).toBeFocused();
  await expect(settings).toContainText('30 days');
  await expect(settings.getByRole('checkbox')).toHaveCount(0);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await settings.getByText('Clear draft now').click();
  await settings.getByText('Cancel').click();
  await expect(settings.getByText('Clear draft now')).toBeFocused();
  expect(await active(page)).toBeTruthy();
  await settings.getByText('Clear draft now').click();
  await settings.getByText('Delete draft').click();
  await expect(settings.getByText('No local drafts')).toBeFocused();
  expect(await active(page)).toBeUndefined();
  await settings.getByText('Home', { exact: true }).click();
  await expect(page.getByText('Start a degustation', { exact: true })).toBeVisible();
});

test('the first offline Settings visit returns to an edited tasting', async ({ page, context }) => {
  await page.goto('/new-degustation');
  await pick(page);
  await expect.poll(async () => Object.keys((await active(page)).picks)).toHaveLength(1);
  const before = await active(page);
  await context.setOffline(true);
  const settings = await guestSettings(page);
  await settings.getByText('Back to tasting').click();
  await expect(page.getByLabel('Remove Lemon')).toBeVisible();
  expect(await active(page)).toEqual(before);
});

test('clearing an offline tasting stays in Settings until Home is reachable', async ({
  page,
  context,
}) => {
  await page.goto('/new-degustation');
  await pick(page);
  await context.setOffline(true);
  const settings = await guestSettings(page);
  await settings.getByText('Clear draft now').click();
  await settings.getByText('Delete draft').click();
  await expect(settings.getByText('No local drafts')).toBeFocused();
  const home = settings.getByRole('button', { name: 'Home' });
  await expect(home).toBeDisabled();
  await expect(settings.getByText(/Reconnect/)).toBeVisible();
  await context.setOffline(false);
  await home.click();
  await expect(page).toHaveURL('/');
  expect(await active(page)).toBeUndefined();
});

test('settings reload and storage retry preserve the original guest draft', async ({ page }) => {
  await page.goto('/new-degustation');
  await pick(page);
  await expect.poll(async () => Object.keys((await active(page)).picks)).toHaveLength(1);
  const before = await active(page);
  await guestSettings(page);
  await expect(page).toHaveURL('/settings');
  await page.addInitScript(() => {
    const readItem = Storage.prototype.getItem;
    Storage.prototype.getItem = function (key) {
      if (key === 'tea.drafts' && !window.allowRead) throw Error('unavailable');

      return readItem.call(this, key);
    };
  });
  await page.reload();
  const main = page.getByRole('main');
  await expect(main.getByRole('alert')).toContainText('Check browser storage');
  await expect(main.getByText('No local drafts')).toHaveCount(0);
  await page.evaluate(() => {
    window.allowRead = true;
  });
  await main.getByRole('button', { name: 'Retry' }).click();
  await main.getByText('Back to tasting').click();
  await expect(page).toHaveURL('/new-degustation');
  await expect(page.getByLabel('Remove Lemon')).toBeVisible();
  expect(await active(page)).toEqual(before);
});

test('member enables cleanup before saving a first tasting', async ({ page }) => {
  test.skip(!process.env.MOCK_OAUTH);

  await page.goto('/new-degustation');
  await pick(page);
  await login(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Profile menu' }).click();
  await page.getByRole('menuitem', { name: 'Settings' }).click();
  await expect(page).toHaveURL('/settings');
  const option = page.getByLabel('Clear my drafts on sign-out');
  await option.click();
  await expect(option).toBeChecked();
  await page.reload();
  await expect(option).toBeChecked();
  await page.getByLabel('Profile menu').click();
  await page.getByText('Sign out').click();
  await expect(page.getByText('Sign in', { exact: true })).toBeVisible();
  expect(
    await page.evaluate(() =>
      Object.values(JSON.parse(localStorage.getItem('tea.drafts')).slots).flat(),
    ),
  ).toEqual([]);
});

test('unavailable browser locks cannot prevent server logout', async ({ page }) => {
  test.skip(!process.env.MOCK_OAUTH);

  await page.goto('/');
  await login(page);
  await page.evaluate(() => Object.defineProperty(navigator, 'locks', { value: undefined }));
  await page.getByLabel('Profile menu').click();
  await page.getByText('Sign out').click();
  await expect(page.getByText('Sign in', { exact: true })).toBeVisible();
  await expect(page.getByText(/Could not verify local cleanup/)).toBeVisible();
  expect((await read(page, 'session/')).user).toBeNull();
});
