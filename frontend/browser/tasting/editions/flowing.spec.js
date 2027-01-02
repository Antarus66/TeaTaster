const { wheelDefault } = require('#browser/shared/fixture.js');
const { test, expect } = require('#browser/shared/api/traffic.js');

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' });

test('Flowing hues preview and inspection preserve only the chosen aromas across sizes', async ({
  page,
}) => {
  const group = page.getByRole('tabpanel').locator('[data-tier=group][aria-label=Citrus]');
  const choices = page.locator('[data-family-browser]');
  const lemon = choices.getByRole('button', { name: 'Lemon', exact: true });
  const data = () => page.evaluate(() => localStorage.getItem('tea.drafts'));
  await wheelDefault(page, 'minimal');
  await page.goto('/');
  const sample = page
    .locator('[data-sample-notes]')
    .getByRole('button', { name: 'Malt', exact: true });
  const before = await data();
  await sample.tap();
  await expect(sample).toHaveAttribute('aria-pressed', 'false');
  expect(await data()).toBe(before);
  await page.getByRole('button', { name: 'Start tasting', exact: true }).tap();
  await page.waitForURL(/new-degustation/);
  await group.waitFor();
  const empty = await data();
  await group.tap();
  await expect(choices.locator('[data-strength-id]')).toHaveCount(8);
  expect(await data()).toBe(empty);
  await lemon.tap();
  await expect(group.locator('circle')).toHaveCount(1);

  const first = await data();
  await expect(page.locator('.picks select')).toHaveCount(0);
  await expect(lemon).toHaveAttribute('aria-pressed', 'true');
  await lemon.focus();
  await page.setViewportSize({ width: 1440, height: 900 });
  const ring = page.locator('[data-ring=outer]');
  await expect(ring).toHaveCount(128);
  const center = page.locator('[data-tier=detail][aria-label=Lemon]');
  await expect(center).toHaveAttribute('aria-pressed', 'true');
  await expect(choices).toHaveCount(0);
  const stop = page.locator('[aria-label=Lemon][tabindex="0"]');
  await expect(stop).toHaveCount(1);
  await expect(stop).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(group).toBeFocused();
  await expect(center).toHaveCount(0);
  expect(await data()).toBe(first);
  await group.press('Enter');
  await center.press('3');
  await expect(page.locator('.tray [data-intensity]')).toHaveText('3');
  await page.setViewportSize({ width: 740, height: 360 });
  await expect(ring).toHaveCount(0);
  await expect(lemon).toHaveAttribute('aria-pressed', 'true');
  await expect(group).toHaveAttribute('aria-pressed', 'true');
  await lemon.press('0');
  await expect(page.locator('.tray [data-intensity]')).toHaveCount(0);
  await expect(page.getByLabel('Remove Lemon', { exact: true })).toHaveCount(1);
  await lemon.press('Space');
  const slider = page.getByRole('slider');
  await expect(slider).toBeVisible();
  await expect(lemon).toHaveAttribute('aria-pressed', 'true');
  await slider.press('Escape');
  await page.getByLabel('Remove Lemon', { exact: true }).click();
  await expect(lemon).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.tray button')).toHaveCount(0);
  expect(
    await page.evaluate(() => [
      document.documentElement.scrollWidth,
      document.documentElement.scrollHeight,
    ]),
  ).toEqual([740, 360]);
});

test('Shino guest inspection starts a single draft only after an aroma tap', async ({ page }) => {
  await wheelDefault(page, 'shino');
  await page.goto('/');
  const data = () => page.evaluate(() => localStorage.getItem('tea.drafts'));
  const empty = await data();
  const honey = page.locator('[data-guest-journey] [data-wheel=citrus]').getByRole('button', {
    name: 'Dark honey',
    exact: true,
  });
  await honey.tap();
  await expect(honey).toHaveAttribute('aria-pressed', 'false');
  await expect(page).toHaveURL('/');
  expect(await data()).toBe(empty);
  await page.getByRole('button', { name: 'Start tasting', exact: true }).tap();
  await page.waitForURL(/new-degustation/);
  await page.getByRole('tabpanel').locator('[data-tier=group][aria-label=Citrus]').tap();
  const note = page.locator('[data-list-note]').filter({ hasText: /^Lemon$/ });
  await note.tap();
  await expect(page.getByLabel('Remove Lemon', { exact: true })).toHaveCount(1);
  const drafts = Object.values(JSON.parse(await data()).slots).flat();
  expect(drafts).toHaveLength(1);
  expect(Object.keys(drafts[0].picks)).toHaveLength(1);
});
