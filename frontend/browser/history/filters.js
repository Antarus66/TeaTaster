async function filter(page, key, value) {
  await page.getByRole('button', { name: 'Filters', exact: true }).click();
  const form = page.getByRole('form', { name: 'Filters' });
  const field = form.locator('[name="' + key + '"]');

  if (await field.evaluate((e) => e.tagName === 'SELECT')) {
    await field.selectOption(value);
  } else {
    await field.fill(value);
  }

  await form.getByRole('button', { name: 'Apply', exact: true }).click();
  await form.waitFor({ state: 'hidden' });
}

module.exports = { filter };
