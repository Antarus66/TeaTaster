const { expect } = require('@playwright/test');
const { fixtureCode } = require('#browser/shared/isolation/index.js');

async function enterProvider(page, provider = 'github', cancel = false, source = 'header') {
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
    back.searchParams.set(
      cancel ? 'error' : 'code',
      cancel ? 'access_denied' : fixtureCode(page.context(), back),
    );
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
}

async function login(page, provider = 'github', cancel = false, source = 'header') {
  await enterProvider(page, provider, cancel, source);

  if (cancel) return;

  const member = page.getByLabel('Profile menu');
  const join = page.getByRole('button', { name: 'Create account', exact: true });
  await expect(member.or(join)).toBeVisible();

  if (await join.isVisible()) {
    await expect(join).toBeDisabled();
    await page.getByRole('checkbox', { name: 'I agree to the Terms of Use.' }).check();
    await join.click();
  }

  await expect(member).toBeVisible();
}

module.exports = { login, enterProvider };
