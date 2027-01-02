const { readFile } = require('node:fs/promises');
const { test, expect } = require('#browser/shared/api/traffic.js');
const { endpoint, pattern } = require('#browser/shared/api/protocol.js');
const { reject, respond, terms } = require('#browser/shared/api/mocks.js');
const { fixture, read } = require('#browser/shared/fixture.js');
const { login } = require('#browser/shared/login.js');

const button = (page, name) => page.getByRole('button', { name, exact: true });

async function verify(page, purpose) {
  const submitted = page.waitForRequest('**/accounts/*/login/');
  await button(page, 'Verify to ' + purpose).click();
  const request = await submitted;
  expect(request.method()).toBe('POST');
  const body = new URLSearchParams(request.postData());
  expect(body.get('csrfmiddlewaretoken')).toBeTruthy();
  expect(body.get('purpose')).toBe(purpose);
  expect(body.get('next')).toBe('/account');
  await expect(button(page, purpose === 'export' ? 'Export data' : 'Delete account')).toBeVisible();
  await expect(page).toHaveURL('/account');
  await expect(page.getByRole('dialog')).toHaveCount(0);
}

test('direct account access redirects guests without requesting private details', async ({
  page,
}) => {
  let requests = 0;
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === endpoint('account/')) requests++;
  });
  await page.goto('/account');
  await expect(page).toHaveURL('/');
  await expect(button(page, 'Sign in')).toBeVisible();
  expect(requests).toBe(0);
});

test.describe('member account', () => {
  test.skip(!process.env.MOCK_OAUTH);

  test('the drawer and profile conceal the previous member during revalidation', async ({
    page,
  }) => {
    await page.goto('/');
    await login(page);
    const profile = page.getByLabel('Profile menu');
    await button(page, 'Open menu').click();
    const teas = page.getByRole('link', { name: 'My teas', exact: true });
    await expect(teas).toBeVisible();
    await expect(page.locator('nav a[href="/account"]')).toHaveCount(0);
    const pending = Promise.withResolvers();
    await page.route(pattern('session/'), async (route) => {
      await pending.promise;
      await route.continue();
    });
    try {
      await page.evaluate(() => window.dispatchEvent(new Event('focus')));
      await expect(teas).toHaveCount(0);
      await expect(page.locator('nav a[href="/settings"], nav > button')).toHaveCount(0);
      await expect(profile).toHaveCount(0);
      await expect(page.locator('nav a[href^="/privacy"]')).toBeVisible();
    } finally {
      pending.resolve();
    }
    await expect(teas).toBeVisible();
    await page.keyboard.press('Escape');
    await profile.press('Enter');
    await expect(page.getByRole('menuitem', { name: 'Account' })).toBeVisible();
  });

  test('a restored account hides prior details until a fresh session and account read succeed', async ({
    page,
  }) => {
    await page.goto('/');
    await login(page);
    await page.goto('/account');
    const details = page.locator('main dl');
    await expect(details).toContainText('GitHub');
    await page.evaluate(() =>
      window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })),
    );
    await expect(details).toHaveCount(0);
    const offline = (route) => route.abort();
    await page.route(pattern('session/'), offline);
    await page.evaluate(() =>
      window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })),
    );
    await expect(page.locator('main').getByRole('alert')).toBeVisible();
    await expect(details).toHaveCount(0);
    await page.unroute(pattern('session/'), offline);
    await button(page.locator('main'), 'Retry').click();
    await expect(details).toContainText('GitHub');
    await page.getByLabel('Profile menu').click();
    await page.getByText('Sign out').click();
    await expect(page).toHaveURL('/');
    await expect(button(page, 'Sign in')).toBeVisible();
    await expect(details).toHaveCount(0);
  });

  test('required terms leave the account privacy contact and sign-out available', async ({
    page,
  }) => {
    await page.goto('/');
    await login(page);
    await page.route(pattern('account/terms/'), (route) => respond(route, terms('required')));
    await page.reload();
    await expect(button(page, 'Continue without accepting')).toBeVisible();
    await button(page, 'Profile menu').press('Enter');
    await page.getByRole('menuitem', { name: 'Account', exact: true }).press('Enter');
    await expect(page).toHaveURL('/account');
    await expect(page.getByRole('menu')).toHaveCount(0);
    await page.getByText('Privacy requests', { exact: true }).click();
    await expect(page.locator('main details')).toContainText(
      'access, correction, erasure, restriction, portability or objection',
    );
    const contact = page.locator('main a[href^="mailto:"]');
    await expect(contact).toBeVisible();
    expect(await contact.getAttribute('href')).toBe('mailto:' + (await contact.innerText()));
    await expect(button(page, 'Verify to export')).toBeEnabled();
    await expect(button(page, 'Verify to delete')).toBeEnabled();
    await button(page, 'Profile menu').press('Enter');
    await expect(page.locator('[role="menuitem"][aria-current="page"]')).toHaveText('Account');
    await page.getByRole('menuitem', { name: 'Sign out' }).press('Enter');
    await expect(page).toHaveURL('/');
    await expect(button(page, 'Sign in')).toBeVisible();
  });

  test('verified export retries a failed request and saves just the owner snapshot', async ({
    page,
  }) => {
    const { name } = await fixture(page);
    const { user } = await read(page, 'session/');
    let exports = 0;
    await page.route(pattern('account/export/'), (route) => {
      exports++;
      return exports === 1 ? reject(route, 503) : route.fallback();
    });
    await button(page, 'Profile menu').click();
    await page.getByRole('menuitem', { name: 'Account', exact: true }).click();
    await expect(page.getByRole('main').getByRole('heading')).toHaveText([
      'Account',
      'Free',
      'Your details',
      'Your data',
      'Delete account',
    ]);
    await verify(page, 'export');
    expect(exports).toBe(0);
    await expect(button(page, 'Verify to delete')).toBeVisible();
    const action = button(page, 'Export data');
    await action.evaluate((node) => {
      node.click();
      node.click();
    });
    await expect(page.locator('main').getByRole('alert')).toContainText('Export failed');
    expect(exports).toBe(1);
    await button(page, 'Retry').click();
    const download = page.waitForEvent('download');
    await action.click();
    const file = await download;
    expect(file.suggestedFilename()).toBe('account.json');
    const data = JSON.parse(await readFile(await file.path(), 'utf8'));
    expect(data.schema_version).toBe(1);
    expect(data.account.id).toBe(user.id);
    expect(data.teas.some((tea) => tea.name === name)).toBe(true);
    expect(data.terms.length).toBeGreaterThan(0);
    expect(data).not.toHaveProperty('_links');
    expect(data).not.toHaveProperty('_actions');
    await expect(page.getByText('JSON download started')).toBeVisible();
    expect(exports).toBe(2);
  });

  test('a failed deletion must reload and confirm again before trying a new command', async ({
    page,
  }) => {
    await page.goto('/');
    await login(page);
    await page.goto('/account');
    await verify(page, 'delete');
    let attempts = 0;
    await page.route(pattern('account/'), (route) => {
      if (route.request().method() !== 'DELETE') return route.fallback();

      attempts++;
      return reject(route, 503);
    });
    const action = button(page, 'Delete account');
    await action.click();
    await button(page.getByRole('dialog'), 'Delete permanently').click();
    await expect(page.locator('main').getByRole('alert')).toContainText(
      'Deletion could not be confirmed',
    );
    await button(page, 'Retry').click();
    await expect(action).toBeEnabled();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect(attempts).toBe(1);
    expect((await read(page, 'session/')).user).toBeTruthy();
  });

  test('deletion requires fresh confirmation, clears both tabs and preserves the locked local save', async ({
    page,
    context,
  }) => {
    await page.goto('/new-degustation');
    await page.getByLabel('Lemon', { exact: true }).press('Enter');
    await login(page, 'github', false, 'details');
    await page.getByText('New tea').click();
    await page.getByLabel('Tea name').fill('Locked local draft');
    await page.getByLabel('Tea type').selectOption({ label: 'Oolong' });
    await page.route(pattern('tastings/'), (route) =>
      route.request().method() === 'POST' ? route.abort() : route.fallback(),
    );
    await page.getByText('Save tasting').click();
    await expect(page.getByText(/Save not confirmed/)).toBeVisible();
    const stored = () => page.evaluate(() => localStorage.getItem('tea.drafts'));
    const draft = await stored();
    const { user } = await read(page, 'session/');
    expect(JSON.parse(draft).slots[user.id][0].pending).toBeTruthy();
    await page.goto('/account');
    let deletions = 0;
    page.on('request', (request) => {
      if (
        request.method() === 'DELETE' &&
        new URL(request.url()).pathname === endpoint('account/')
      ) {
        deletions++;
      }
    });
    await verify(page, 'delete');
    await expect(button(page, 'Verify to export')).toBeVisible();
    const other = await context.newPage();
    await other.goto('/account');
    await expect(button(other, 'Delete account')).toBeVisible();
    await page.bringToFront();
    const action = button(page, 'Delete account');
    await action.click();
    const dialog = page.getByRole('dialog');
    await expect(button(dialog, 'Cancel')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(action).toBeFocused();
    await action.click();
    await button(dialog, 'Cancel').click();
    expect(deletions).toBe(0);
    expect((await read(page, 'session/')).user.id).toBe(user.id);
    await action.click();
    const response = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === endpoint('account/') &&
        response.request().method() === 'DELETE',
    );
    await button(dialog, 'Delete permanently').click();
    expect((await response).status()).toBe(204);
    expect(deletions).toBe(1);
    await expect(page.locator('main').getByRole('status')).toContainText(
      'Drafts and unconfirmed saves remain',
    );
    await expect(button(page, 'Sign in')).toBeVisible();
    await expect(other).toHaveURL('/');
    await expect(button(other, 'Sign in')).toBeVisible();
    expect((await read(page, 'session/')).user).toBeNull();
    expect(await stored()).toBe(draft);
    await page.reload();
    await expect(page).toHaveURL('/');
    await expect(page.getByText('Your details')).toHaveCount(0);
    await other.close();
  });
});
