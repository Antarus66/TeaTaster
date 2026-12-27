const { test, expect } = require('#browser/shared/api/traffic.js');
const { fixture } = require('#browser/shared/fixture.js');
const { pattern, matches } = require('#browser/shared/api/protocol.js');
const { respond } = require('#browser/shared/api/mocks.js');

test.use({ reducedMotion: 'reduce' });

async function checkGateway(page, path) {
  const discovery = page.waitForResponse(
    (response) =>
      matches('session/')(new URL(response.url())) && response.request().method() === 'GET',
  );
  await page.goto(path);
  const { data } = await (await discovery).json();
  const enabled = data.feature_flags.tasting_styles;

  if (process.env.TEA_TEST_FLAGS) expect(enabled).toBe(process.env.TEA_TEST_FLAGS === 'on');

  await expect(page.getByRole('tab')).toHaveCount(3);
  await expect(page.locator('svg[data-artwork=classic]')).toBeVisible();
  await expect(page.locator('[data-trigger=gallery]')).toHaveCount(enabled ? 1 : 0);

  if (enabled) {
    await page.locator('[data-trigger=gallery]').click();
    await expect(page.locator('[data-style=lotus]')).toBeVisible();
    await page.keyboard.press('Escape');
  }

  await page.getByRole('tab').nth(1).click();
  await expect(page.locator('[data-ready="2d"]')).toBeVisible();
  await expect(page.locator('[data-trigger=gallery]')).toHaveCount(enabled ? 1 : 0);
}

test('live tasting follows the gateway style decision', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await checkGateway(page, '/new-degustation');
});

test('private review follows the gateway style decision', async ({ page }) => {
  test.skip(!process.env.MOCK_OAUTH);

  const { path } = await fixture(page, 'github', true);
  await checkGateway(page, path);
});

test('disabling styles dismisses the picker, restores Classic and preserves the active review', async ({
  page,
}) => {
  test.skip(!process.env.MOCK_OAUTH);

  const { path, get, id } = await fixture(page, 'github', true);
  const original = await get('tastings/' + id + '/');
  const session = await get('session/');
  let enabled = true;
  await page.route(pattern('session/'), (route) =>
    respond(route, {
      ...session,
      user: { ...session.user, premium_styles: true },
      feature_flags: { tea_taster_probe: true, tasting_styles: enabled },
    }),
  );
  await page.goto(path);
  const trigger = page.locator('[data-trigger=gallery]');
  await trigger.click();
  await page.locator('[data-style=lotus]').click();
  await expect(trigger).toHaveAccessibleName(/Lotus/);
  const profile = page.getByRole('tab').nth(1);
  await profile.click();
  await expect(page.locator('[data-ready="2d"]')).toBeVisible();
  await trigger.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  enabled = false;
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(trigger).toHaveCount(0);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(profile).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('[data-artwork=lotus]')).toHaveCount(0);
  enabled = true;
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(trigger).toHaveAccessibleName(/Classic/);
  expect(await get('tastings/' + id + '/')).toEqual(original);
});
