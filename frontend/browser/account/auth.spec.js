const { pattern, endpoint } = require('#browser/shared/api/protocol.js');
const { reject } = require('#browser/shared/api/mocks.js');
const { test, expect } = require('#browser/shared/api/traffic.js');
const { login } = require('#browser/shared/login.js');

test.skip(!process.env.MOCK_OAUTH);

for (const provider of ['google', 'facebook', 'github']) {
  test(provider + ' header login and logout', async ({ page }) => {
    await page.goto('/new-degustation');
    await login(page, provider);
    await expect(page).toHaveURL(/new-degustation/);
    await page.getByLabel('Profile menu').click();
    await page.getByText('Sign out').click();
    await expect(page.getByText('Sign in', { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByText('Sign in', { exact: true })).toBeVisible();
  });

  test(provider + ' direct tasting sign-in keeps the draft until Save', async ({ page }) => {
    const saved = [];
    page.on('request', (request) => {
      if (
        request.method() === 'POST' &&
        new URL(request.url()).pathname === endpoint('tastings/')
      ) {
        saved.push(request.url());
      }
    });
    await page.goto('/new-degustation');
    await page.getByLabel('Lemon', { exact: true }).press('Enter');
    const slots = () => page.evaluate(() => JSON.parse(localStorage['tea.drafts']).slots);
    await expect.poll(async () => Object.keys((await slots()).guest[0].picks).length).toBe(1);
    const original = (await slots()).guest[0];
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await login(page, provider, false, 'details');
    await expect(page).toHaveURL(/new-degustation/);
    await expect(page.getByRole('button', { name: 'Save tasting' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Remove Lemon' })).toBeVisible();
    expect((await slots()).guest).toBeUndefined();
    const claimed = Object.values(await slots())
      .flat()
      .find((draft) => draft.id === original.id);
    expect(claimed?.picks).toEqual(original.picks);
    expect(saved).toHaveLength(0);
  });
}

test('cancel from Details reopens the chooser and the tasting can be resumed', async ({ page }) => {
  await page.goto('/new-degustation');
  await page.getByLabel('Lemon', { exact: true }).press('Enter');
  await login(page, 'facebook', true, 'details');
  const dialog = page.getByRole('dialog', { name: 'Sign in' });
  await expect(dialog.getByRole('button', { name: 'Sign in with Google' })).toBeVisible();
  await dialog.getByRole('button', { name: 'Close' }).click();
  await page.getByRole('button', { name: 'Resume', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Remove Lemon' })).toBeVisible();
});

test('a session retry restores provider choices and keeps the local draft', async ({ page }) => {
  await page.goto('/new-degustation');
  await page.getByLabel('Lemon', { exact: true }).press('Enter');
  const sessionUrl = pattern('session/');
  const failSession = (route) => reject(route, 503, 'Session unavailable');
  await page.route(sessionUrl, failSession);
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  const footer = page.getByRole('group', {
    name: 'Sign in to keep your history',
  });
  await expect(footer.getByRole('alert')).toContainText('Sign-in is unavailable');
  await page.unroute(sessionUrl, failSession);
  await footer.getByRole('button', { name: 'Retry session' }).click();
  await expect(footer.getByRole('button', { name: 'Sign in with Google' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Remove Lemon' })).toBeVisible();
});
