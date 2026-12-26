const { expect } = require('@playwright/test');

async function login(page, provider = 'github', cancel = false, source = 'header') {
  await page.route('**/accounts/*/login/', async (route) => {
    const request = route.request();
    expect(request.method()).toBe('POST');
    expect(new URL(request.url()).pathname).toBe('/accounts/' + provider + '/login/');
    const data = new URLSearchParams(request.postData());
    expect(data.get('csrfmiddlewaretoken')).toBeTruthy();
    expect(data.get('next')).toBe(new URL(page.url()).pathname);
    const response = await route.fetch({ maxRedirects: 0 });
    const params = new URL(response.headers().location).searchParams;
    const back = new URL(params.get('redirect_uri'));
    back.searchParams.set('state', params.get('state'));
    back.searchParams.set(cancel ? 'error' : 'code', cancel ? 'access_denied' : 'fixture');
    await route.fulfill({ status: 302, headers: { location: back.href } });
  });

  if (source === 'header') {
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  }

  const surface =
    source === 'details'
      ? page.getByRole('group', { name: 'Sign in to keep your history' })
      : page.getByRole('dialog', { name: 'Sign in' });
  await surface
    .getByRole('button', { name: new RegExp('^Sign in with ' + provider + '$', 'i') })
    .click();

  if (!cancel) await expect(page.getByLabel('Profile menu')).toBeVisible();
}

module.exports = { login };
