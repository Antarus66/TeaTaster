async function filter(page, key, value) {
  await page.getByText('Filters', { exact: true }).click();
  await page.getByLabel('Criterion').selectOption(key);
  const field = page.locator('.filterForm label').last().locator('input,select');
  if (await field.evaluate((e) => e.tagName === 'SELECT')) await field.selectOption(value);
  else await field.fill(value);
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  await page.locator('.filterForm').waitFor({ state: 'hidden' });
}
module.exports = { filter };
