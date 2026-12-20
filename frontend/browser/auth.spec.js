const { test, expect } = require('@playwright/test');
const { login } = require('./login');
test.skip(!process.env.MOCK_OAUTH);
for (const provider of ['github', 'google', 'facebook']) {
  test(provider + ' login and logout', async ({ page }) => {
    await page.goto('/new-degustation');
    await login(page, provider);
    await expect(page).toHaveURL(/new-degustation/);
    await page.getByLabel('Profile menu').click();
    await page.getByText('Sign out').click();
    await expect(page.getByText('Sign in', { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByText('Sign in', { exact: true })).toBeVisible();
  });
}
