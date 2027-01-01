const { test, expect } = require('@playwright/test');

test('guest starts a tasting', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start tasting', exact: true }).click();
  await page.waitForURL(/new-degustation/);
  await expect(page.locator('svg[data-aroma-wheel]')).toHaveCount(1);
});
