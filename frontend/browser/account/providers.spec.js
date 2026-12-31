const { test, expect } = require('#browser/shared/api/traffic.js');
const { login } = require('#browser/shared/login.js');
const { read } = require('#browser/shared/fixture.js');

const instructions = {
  en: [/close your account/i, /verify identity/i],
  uk: [/закрити обліковий запис/i, /перевірити вашу особу/i],
  cs: [/uzavření účtu/i, /ověřit vaši totožnost/i],
};

test('the public home page links to the privacy policy and terms', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('main h1')).toBeVisible();

  for (const kind of ['terms', 'privacy']) {
    const link = page.locator(`footer a[href^="/${kind}?"]`);
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute(
      'href',
      /^\/(privacy|terms)\?lang=en&version=\d+\.\d+\.\d+$/,
    );
  }
});

test('provider URLs serve anonymous terms and deletion instructions without a session', async ({
  page,
}) => {
  const methods = [];
  await page.route('**/api/**', (route) => {
    methods.push(route.request().method());

    return route.abort();
  });

  for (const kind of ['privacy', 'terms']) {
    for (const language of ['', 'en', 'uk', 'cs']) {
      const path = '/' + kind + (language ? '?lang=' + language : '');
      const response = await page.goto(path);
      expect(response.status()).toBe(200);
      expect(response.request().redirectedFrom()).toBeNull();
      await expect(page).toHaveURL(path);
      const article = page.locator('main article');
      await expect(article).toHaveAttribute('lang', language || 'en');
      await expect(article.locator('h1')).toBeVisible();

      if (kind === 'privacy') {
        for (const pattern of instructions[language || 'en']) {
          await expect(article).toContainText(pattern);
        }

        await expect(article).toContainText(/\S+@\S+\.\S+/);

        // The published notice describes production, independently of mock sign-in buttons.
        await expect(article).toContainText('GitHub');
        await expect(article).not.toContainText(/Google|Facebook/);
      }
    }
  }

  expect(methods).toEqual([]);
});

function watchSignIn(page) {
  const submissions = [];

  page.on('request', (request) => {
    const { pathname } = new URL(request.url());

    if (request.method() === 'POST' && /^\/accounts\/[^/]+\/login\/$/.test(pathname)) {
      submissions.push(pathname);
    }
  });

  return submissions;
}

async function checkOrder(page, surface) {
  const buttons = surface.getByRole('button', { name: /^Sign in with / });
  await expect(buttons).toHaveCount(3);
  const providers = ['Google', 'Facebook', 'GitHub'];
  let right = 0;
  await buttons.first().focus();

  for (const [index, provider] of providers.entries()) {
    const button = buttons.nth(index);
    await expect(button).toHaveAccessibleName('Sign in with ' + provider);
    await expect(button).toBeFocused();
    const bounds = await button.boundingBox();
    expect(bounds.x).toBeGreaterThanOrEqual(right);
    expect(bounds.width).toBeGreaterThanOrEqual(44);
    expect(bounds.height).toBeGreaterThanOrEqual(44);
    right = bounds.x + bounds.width;
    const mark = button.locator('span[aria-hidden="true"]');
    await expect(mark).toHaveCSS('width', '40px');
    await expect(mark).toHaveCSS('height', '40px');
    const dimensions = await mark.evaluate(async (element) => {
      const source = new URL(getComputedStyle(element).backgroundImage.slice(5, -2));

      if (source.origin !== location.origin && source.protocol !== 'data:') {
        throw Error('Provider artwork must be local');
      }

      const image = new Image();
      image.src = source.href;
      await image.decode();

      return [image.naturalWidth, image.naturalHeight];
    });
    expect(dimensions).toEqual(
      { Google: [40, 40], Facebook: [2084, 2084], GitHub: [98, 96] }[provider],
    );

    if (index < providers.length - 1) await page.keyboard.press('Tab');
  }
}

test('offline chooser and Details keep the guest draft without submitting sign-in', async ({
  page,
  context,
}) => {
  const submissions = watchSignIn(page);
  await page.goto('/new-degustation');
  await page.getByLabel('Lemon', { exact: true }).press('Enter');
  const lemon = page.getByRole('button', { name: 'Remove Lemon' });
  await expect(lemon).toBeVisible();
  await context.setOffline(true);
  const footer = page.getByRole('group', { name: 'Sign in to keep your history' });
  await footer.getByRole('button', { name: 'Sign in with Facebook' }).click();
  await expect(footer.getByRole('alert')).toHaveText('Sign-in requires a connection.');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  const chooser = page.getByRole('dialog', { name: 'Sign in', exact: true });
  await chooser.getByRole('button', { name: 'Sign in with Google' }).click();
  await expect(chooser.getByRole('alert')).toHaveText('Sign-in requires a connection.');
  await page.keyboard.press('Escape');
  await expect(chooser).toHaveCount(0);
  await expect(lemon).toBeVisible();
  expect(submissions).toEqual([]);
});

for (const provider of ['google', 'facebook', 'github']) {
  for (const source of ['header', 'details']) {
    test(`${provider} cancellation from ${source} keeps the guest draft and ordered retry`, async ({
      page,
    }) => {
      test.skip(!process.env.MOCK_OAUTH);
      const submissions = watchSignIn(page);
      await page.goto('/new-degustation');
      await page.getByLabel('Lemon', { exact: true }).press('Enter');
      const details = page.getByRole('group', { name: 'Sign in to keep your history' });
      await checkOrder(page, details);
      await login(page, provider, true, source);
      const chooser = page.getByRole('dialog', { name: 'Sign in', exact: true });
      await checkOrder(page, chooser);
      expect(submissions).toEqual(['/accounts/' + provider + '/login/']);
      expect((await read(page, 'session/')).user).toBeNull();
      await chooser.getByRole('button', { name: 'Close' }).click();
      await page.getByRole('button', { name: 'Resume', exact: true }).click();
      await expect(page.getByRole('button', { name: 'Remove Lemon' })).toBeVisible();
    });
  }
}
