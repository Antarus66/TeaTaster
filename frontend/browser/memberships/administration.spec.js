const { test, expect } = require('@playwright/test');

const base = process.env.BASE_URL || 'http://127.0.0.1:8080';
const loopback = ['127.0.0.1', 'localhost', '::1'].includes(new URL(base).hostname);

test('administrator reviews and restores the membership matrix on desktop and phone', async ({
  page,
}) => {
  test.skip(!loopback || !process.env.MOCK_OAUTH || !process.env.TEST_ADMIN_PASSWORD);
  await page.goto('/admin/login/');
  await page.locator('#id_username').fill('browser-admin');
  await page.locator('#id_password').fill(process.env.TEST_ADMIN_PASSWORD);
  await page.locator('input[type="submit"]').click();
  await page.goto('/administration/memberships');
  const terms = page.getByRole('checkbox', { name: 'I agree to the Terms of Use.' });
  await page.waitForLoadState('networkidle');

  if (await terms.isVisible()) {
    await terms.check();
    await page.getByRole('button', { name: 'Accept terms' }).click();
  }

  const matrix = page.getByRole('table', { name: 'Plan benefits' });
  await expect(matrix).toBeVisible();
  const free = page.getByRole('checkbox', { name: 'Premium wheels · Free' });
  const search = page.getByRole('combobox', { name: 'Find a feature' });
  await search.fill('whee');
  await page.getByRole('option', { name: 'Premium wheels' }).click();
  await expect(search).toHaveValue('Premium wheels');
  await page.getByRole('button', { name: 'Clear selection' }).click();
  await expect(search).toHaveValue('');
  const before = await free.isChecked();
  try {
    await free.click();
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByText('Changes saved.')).toBeVisible();
    await expect(free).toBeChecked({ checked: !before });
  } finally {
    if ((await free.isChecked()) !== before) {
      await free.click();
      await page.getByRole('button', { name: 'Save changes' }).click();
      await expect(free).toBeChecked({ checked: before });
      await expect(page.getByRole('button', { name: 'Save changes' })).toBeDisabled();
    }
  }

  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 844 });

    for (const section of ['plans', 'grants', 'invitations']) {
      await page.getByRole('tab', { name: new RegExp('^' + section + '$', 'i') }).click();
      await expect(page.getByRole('table').first()).toBeVisible();
      await expect(page.locator('header')).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    }
  }
});
