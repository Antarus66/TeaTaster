const { expect } = require('@playwright/test');
async function login(page, provider = 'github', cancel = false, opened = false) {
  await page.route('**/accounts/*/login/', async (route) => {
    const response = await route.fetch({ maxRedirects: 0 });
    const params = new URL(response.headers().location).searchParams;
    const back = new URL(params.get('redirect_uri'));
    back.searchParams.set('state', params.get('state'));
    back.searchParams.set(cancel ? 'error' : 'code', cancel ? 'access_denied' : 'fixture');
    await route.fulfill({ status: 302, headers: { location: back.href } });
  });
  if (!opened) await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.getByRole('button', { name: provider }).click();
  if (!cancel && !opened) await expect(page.getByLabel('Profile menu')).toBeVisible();
}
module.exports = { login };
