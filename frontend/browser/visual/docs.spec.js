const { test, expect } = require('#browser/shared/api/traffic.js');

test('both API readers render the deployed contract', async ({ page }) => {
  test.skip(!process.env.BASE_URL);

  for (const path of ['swagger', 'redoc']) {
    const schema = page.waitForResponse((r) => r.url().includes('/api/v1/schema/') && r.ok());
    await page.goto('/api/v1/' + path + '/');
    await schema;
    await expect(page.getByText('/api/v1/ready/', { exact: false }).first()).toBeVisible();
  }
});
