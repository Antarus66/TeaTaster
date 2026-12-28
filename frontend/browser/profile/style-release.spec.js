const { test, expect } = require('#browser/shared/api/traffic.js');
const { fixture } = require('#browser/shared/fixture.js');
const { pattern, matches } = require('#browser/shared/api/protocol.js');
const { session: memberSession } = require('#browser/shared/contracts.js');
const { currentTerms, respond } = require('#browser/shared/api/mocks.js');

test.use({ reducedMotion: 'reduce' });

async function checkGateway(page, path) {
  const discovery = page.waitForResponse(
    (response) =>
      matches('session/')(new URL(response.url())) && response.request().method() === 'GET',
  );
  await page.goto(path);
  const { data } = await (await discovery).json();
  const enabled = data.feature_flags.tasting_styles;
  const editable = path === '/new-degustation';

  if (process.env.TEA_TEST_FLAGS) expect(enabled).toBe(process.env.TEA_TEST_FLAGS === 'on');

  await expect(page.getByRole('tab')).toHaveCount(3);
  await expect(page.locator('svg[data-artwork=shino]')).toBeVisible();
  await expect(page.locator('[data-trigger=gallery]')).toHaveCount(enabled && editable ? 1 : 0);

  if (enabled && editable) {
    await page.locator('[data-trigger=gallery]').click();
    await expect(page.locator('[data-style=lotus]')).toBeVisible();
    await page.keyboard.press('Escape');
  }

  await page.getByRole('tab').nth(1).click();
  await expect(page.locator('[data-ready="2d"]')).toBeVisible();
  await expect(page.locator('[data-trigger=gallery]')).toHaveCount(enabled && editable ? 1 : 0);
}

test('live tasting follows the gateway style decision', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await checkGateway(page, '/new-degustation');
});

test('private review keeps the saved wheel under either gateway decision', async ({ page }) => {
  test.skip(!process.env.MOCK_OAUTH);

  const { path } = await fixture(page, 'github', true);
  await checkGateway(page, path);
});

test('disabling the picker preserves a draft and its selected artwork', async ({ page }) => {
  test.skip(!process.env.MOCK_OAUTH);

  const { get } = await fixture(page, 'github', true);
  const session = await get('session/');
  let enabled = true;
  await page.route(pattern('session/'), (route) =>
    respond(route, {
      ...session,
      user: { ...session.user, premium_styles: true },
      feature_flags: { tea_taster_probe: true, tasting_styles: enabled, premium_wheels: true },
    }),
  );
  await page.goto('/new-degustation');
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
  await expect(page.locator('[data-artwork=lotus]')).toBeAttached();
  enabled = true;
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(trigger).toHaveAccessibleName(/Lotus/);
});

test('live premium visuals require both the release decision and the account grant', async ({
  page,
}) => {
  let enabled = false;
  let granted = true;
  await currentTerms(page);
  await page.route(pattern('session/'), (route) =>
    respond(route, {
      ...memberSession('Member', { premium_styles: granted }),
      feature_flags: { tea_taster_probe: false, tasting_styles: true, premium_wheels: enabled },
    }),
  );
  await page.route(pattern('teas/**'), (route) =>
    respond(route, { count: 0, results: [], next: null, previous: null }),
  );
  await page.route(pattern('tea-types/'), (route) => respond(route, []));
  await page.goto('/new-degustation');
  const trigger = page.locator('[data-trigger=gallery]');
  const brush = page.locator('[data-style=brush]');
  async function refresh() {
    const response = page.waitForResponse(pattern('session/'));
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await response;
  }
  await trigger.click();
  await brush.click();
  await expect(page.locator('[data-print=brush]')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  enabled = true;
  await refresh();
  await trigger.click();
  await expect(brush).toHaveAttribute('aria-pressed', 'false');
  await brush.click();
  await expect(trigger).toHaveAccessibleName(/Brush wakes/);
  await expect(page.locator('svg[data-artwork=ink]').first()).toBeVisible();
  enabled = false;
  await refresh();
  await expect(trigger).toHaveAccessibleName(/Shino/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  enabled = true;
  granted = false;
  await refresh();
  await trigger.click();
  await brush.click();
  await expect(page.locator('[data-print=brush]')).toBeVisible();
});
