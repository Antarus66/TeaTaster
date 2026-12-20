const { test, expect } = require('@playwright/test');
const { filter } = require('./filters');

test('staged dates and options survive rotation, apply once and preserve criteria', async ({
  page,
}) => {
  const requests = [];
  await page.route('**/api/v1/session/', (r) =>
    r.fulfill({ json: { user: { id: 'test', name: 'Owner' } } }),
  );
  await page.route('**/api/v1/tea-types/', (r) => r.fulfill({ json: [{ id: 2, name: 'Green' }] }));
  await page.route('**/api/v1/tastings/?*', (r) => {
    requests.push(new URL(r.request().url()).searchParams);
    return r.fulfill({
      json: { total: 22, results: [], aromas: [{ id: 'retired', en: 'Retired', ua: 'Знятий' }] },
    });
  });
  await page.goto('/');
  const toggle = page.locator('.filters>button').first();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect.poll(() => requests.length).toBe(2);
  await toggle.click();
  const form = page.getByRole('form');
  await form.locator('[name=name]').fill(' Mist ');
  await form.locator('[name=aroma]').selectOption('retired');
  await page.setViewportSize({ width: 320, height: 568 });
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(form.locator('[name=name]')).toHaveValue(' Mist ');
  await form.locator('[name=type]').selectOption('2');
  await form.getByText('Apply').click();
  await expect(toggle).toBeFocused();
  await expect.poll(() => requests.length).toBe(3);
  expect(Object.fromEntries(requests[2])).toMatchObject({
    name: 'Mist',
    type: '2',
    aroma: 'retired',
    page: '1',
  });
  await toggle.click();
  await form.getByText('Clear', { exact: true }).click();
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(page.locator('.filters .pill')).toHaveCount(3);
  await toggle.click();
  await page.mouse.click(10, 8);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await filter(page, 'rating', '3');
  await page.locator('.filters .pill button').last().click();
  await expect(page.locator('.filters .pill')).toHaveCount(3);
  await page.locator('.filters>button').last().click();
  await expect(page.locator('.filters .pill')).toHaveCount(0);
});
