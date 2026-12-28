const { test, expect } = require('#browser/shared/api/traffic.js');

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' });

test('Flowing hues preview and inspection preserve only the chosen aromas across sizes', async ({
  page,
}) => {
  const group = page.locator('[data-tier=group][aria-label=Citrus]');
  const choices = page.locator('[data-family-browser]');
  const lemon = choices.getByRole('button', { name: 'Lemon', exact: true });
  const data = () => page.evaluate(() => localStorage.getItem('tea.drafts'));
  await page.goto('/');
  await group.waitFor();
  const empty = await data();
  await group.tap();
  await expect(choices.locator('[data-strength-id]')).toHaveCount(12);
  expect(await data()).toBe(empty);
  await lemon.tap();
  await page.waitForURL(/new-degustation/);
  await expect(group.locator('circle')).toHaveCount(1);

  const first = await data();
  await group.press('Space');
  await expect(lemon).toHaveAttribute('aria-pressed', 'true');
  await page.setViewportSize({ width: 1440, height: 900 });
  const ring = page.locator('[data-ring=outer]');
  await expect(ring).toHaveCount(136);
  const center = page.locator('[data-tier=detail][aria-label=Lemon]');
  await expect(center).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[aria-label=Lemon][tabindex="0"]')).toHaveCount(0);
  await expect(lemon).toHaveJSProperty('tabIndex', 0);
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
  await expect(lemon).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.tray button')).toHaveCount(0);
  expect(
    await page.evaluate(() => [
      document.documentElement.scrollWidth,
      document.documentElement.scrollHeight,
    ]),
  ).toEqual([740, 360]);
});
