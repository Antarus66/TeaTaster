const { enableStyles } = require('#browser/profile/styleFlag.js');
const { wheelDefault } = require('#browser/shared/fixture.js');
const { pattern } = require('#browser/shared/api/protocol.js');
const { reject } = require('#browser/shared/api/mocks.js');
const { test, expect } = require('#browser/shared/api/traffic.js');
const { login } = require('#browser/shared/login.js');

const leaf = (page) =>
  page.viewportSize().width === 390
    ? page.locator('[data-family-browser]').getByRole('button', { name: 'Lemon', exact: true })
    : page.locator('[data-ring=outer][aria-label=Lemon]');
const marker = (page) => page.locator('.tray [data-intensity]');

async function coordinates(page) {
  const target = leaf(page);
  await target.scrollIntoViewIfNeeded();
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  const box = await (
    page.viewportSize().width === 390 ? target : target.locator('path').first()
  ).boundingBox();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

test('a pick opens intensity, preserves an unset value and can be rated or removed', async ({
  page,
}) => {
  await page.goto('/new-degustation');
  await expect(leaf(page)).toBeVisible();
  const slider = page.getByRole('slider');
  const plain = page.getByRole('button', { name: 'Remove Lemon', exact: true });
  const point = await coordinates(page);

  await page.mouse.click(point.x, point.y);
  await expect(plain).toBeVisible();
  await expect(slider).toBeFocused();
  await expect(slider).toHaveValue('4');
  await expect(marker(page)).toHaveCount(0);
  await expect(page.getByText('Hold an aroma on the wheel to set its intensity.')).toHaveCount(0);

  await slider.press('ArrowLeft');
  await expect(slider).toHaveAttribute('aria-valuetext', '3 · Distinct note');
  await slider.press('Escape');
  await expect(slider).toHaveCount(0);
  await expect(leaf(page)).toBeFocused();
  await expect(plain).toBeVisible();
  await expect(marker(page)).toHaveCount(0);

  await leaf(page).press('Enter');
  await expect(slider).toHaveValue('4');
  await slider.press('Enter');
  await expect(marker(page)).toHaveText('4');
  await leaf(page).press('Space');
  await expect(slider).toHaveValue('4');
  await slider.press('Home');
  await slider.press('Enter');
  await expect(plain).toBeVisible();
  await expect(marker(page)).toHaveCount(0);
  await page.reload();
  await expect(plain).toBeVisible();
  await plain.click();
  await expect(plain).toHaveCount(0);
});

test('changing infusion closes an open editor and retains the original pick', async ({ page }) => {
  await page.goto('/new-degustation');
  const tracking = page.getByLabel('Track infusions');
  await tracking.click();
  await expect(tracking).toBeChecked();
  await leaf(page).press('Enter');
  const slider = page.getByRole('slider');
  await expect(slider).toBeVisible();
  const number = page.getByLabel('Infusion number');
  await number.fill('2');
  await number.press('Enter');
  await expect(slider).toHaveCount(0);
  await expect(number).toHaveValue('2');
  await expect(marker(page)).toHaveCount(0);
  await number.fill('1');
  await number.press('Enter');
  await expect(leaf(page)).toHaveAttribute('aria-pressed', 'true');
});

test.describe('phone intensity', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('tapping an aroma opens its slider and the chip removes the pick', async ({ page }) => {
    await wheelDefault(page, 'minimal');
    await page.goto('/new-degustation');
    await page.locator('[data-tier=group][aria-label=Citrus]').tap();
    await expect(leaf(page)).toBeVisible();
    await leaf(page).tap();
    const slider = page.getByRole('slider');
    await expect(slider).toBeFocused();
    await expect(leaf(page)).toHaveAttribute('aria-pressed', 'true');
    await expect(marker(page)).toHaveCount(0);
    await slider.press('End');
    await slider.press('Enter');
    await expect(marker(page)).toHaveText('5');
    await leaf(page).tap();
    await expect(slider).toHaveValue('5');
    await slider.press('Escape');
    await expect(leaf(page)).toBeFocused();
    await expect(marker(page)).toHaveText('5');
    await page.getByRole('button', { name: /Remove Lemon · Intensity 5/ }).tap();
    await expect(leaf(page)).toHaveAttribute('aria-pressed', 'false');
    await expect(marker(page)).toHaveCount(0);
  });
});

for (const drawing of ['shino', 'cloudy-mountains']) {
  test(
    (drawing === 'shino' ? '' : 'Cloudy Mountains ') +
      'tracked and session values survive offline edits, guest claim, rejection and exact retry',
    async ({ page, context }) => {
      test.skip(!process.env.MOCK_OAUTH);

      if (drawing === 'cloudy-mountains') await enableStyles(page);

      await page.goto('/new-degustation');

      if (drawing === 'cloudy-mountains') {
        await page.locator('[data-trigger=gallery]').click();
        await page.locator('[data-style=cloudy-mountains]').click();
        await expect(page.locator('[data-trigger=gallery]')).toHaveAccessibleName(
          /Cloudy Mountains/,
        );
        await expect
          .poll(() =>
            page.evaluate(
              () => JSON.parse(localStorage['tea.drafts']).slots.guest[0].wheel.revision,
            ),
          )
          .toBe(4);
      }

      await expect(page.locator('svg[data-artwork=' + drawing + ']')).toBeVisible();
      const track = page.getByLabel('Track infusions');
      await track.click();
      await expect(track).toBeChecked();
      await context.setOffline(true);
      await leaf(page).press('4');
      await expect(marker(page)).toHaveText('4');
      const number = page.getByLabel('Infusion number');
      await number.fill('2');
      await number.press('Enter');
      await expect(number).toHaveValue('2');
      await leaf(page).press('2');
      await expect(marker(page)).toHaveText(['4', '2']);
      await track.click();
      await expect(track).not.toBeChecked();
      await expect(marker(page)).toHaveCount(0);
      await leaf(page).press('3');
      await expect(marker(page)).toHaveText('3');
      await context.setOffline(false);
      await page.reload();
      await expect(page.locator('svg[data-artwork=' + drawing + ']')).toBeVisible();
      await expect(marker(page)).toHaveText('3');
      await track.click();
      await expect(track).toBeChecked();
      await expect(marker(page)).toHaveText(['4', '2']);
      await login(page);
      await expect(marker(page)).toHaveText(['4', '2']);
      await page.getByText('New tea').click();
      await page.getByLabel('Tea name').fill('Intensity ' + Date.now());
      await page.getByLabel('Tea type').selectOption({ label: 'Green' });
      const bodies = [];
      await page.route(pattern('tastings/'), async (route) => {
        if (route.request().method() !== 'POST') return route.continue();

        bodies.push(route.request().postDataJSON());

        if (bodies.length === 1) return reject(route, 400, 'Rejected');

        const response = await route.fetch();

        if (bodies.length === 2) return route.abort();

        await route.fulfill({ response });
      });
      const save = page.getByText('Save tasting', { exact: true });
      await save.click();
      await expect(page.getByText(/Could not save/)).toBeVisible();
      await expect(marker(page)).toHaveText(['4', '2']);
      await save.click();
      await expect(page.getByText(/Save not confirmed/)).toBeVisible();
      await page.reload();
      await expect(page.locator('[data-ring][role=button]')).toHaveCount(0);
      await page.getByText('Retry save').click();
      await expect(page).toHaveURL(/saved=/, { timeout: 15_000 });
      expect(bodies[2]).toEqual(bodies[1]);
      const key = bodies[1].groups[0].picks[0];
      expect(bodies[1].groups.map((g) => g.intensities)).toEqual([{ [key]: 4 }, { [key]: 2 }]);
    },
  );
}
