const { test, expect } = require('@playwright/test');
const { login } = require('./login');
const { write } = require('./fixture');

// Run only in a disposable Compose project. Publication appends immutable versions.
test('admin publication during a guest tasting preserves the historical public result', async ({
  page,
  browser,
}) => {
  test.skip(!process.env.MOCK_OAUTH || !process.env.TEST_ADMIN_PASSWORD);
  const admin = await browser.newPage();
  const current = async () => (await page.request.get('/api/v1/wheels/current/')).json();
  const before = await current();
  const lemon = before.root.children
    .find((n) => n.en === 'Fruits')
    .children[0].children.find((n) => n.en === 'Lemon');
  const edit = async (label, retired) => {
    await admin.goto('/admin/tea/catalognode/' + lemon.id + '/change/');
    await admin.locator('#id_en').fill(label);
    await admin.locator('#id_retired').setChecked(retired);
    await admin.locator('[name=_save]').click();
    await expect(admin.locator('.success')).toBeVisible();
  };
  await admin.goto('/admin/login/');
  await admin.locator('#id_username').fill('browser-admin');
  await admin.locator('#id_password').fill(process.env.TEST_ADMIN_PASSWORD);
  await admin.getByRole('button', { name: 'Log in' }).click();
  await page.goto('/new-degustation');
  await page.getByText('Track infusions').click();
  const pick = () => page.getByLabel('Lemon', { exact: true }).press('Enter');
  await pick();
  const input = page.getByLabel('Infusion number');
  await input.fill('3');
  await input.press('Enter');
  await expect(input).toHaveValue('3');
  await pick();
  await expect(page.getByLabel('Remove Lemon · Infusion 3', { exact: true })).toBeVisible();
  await page.getByText('Track infusions').click();
  await expect(page.getByText('Edit infusions')).toHaveCount(0);
  try {
    await edit('Changed lemon', false);
    expect(JSON.stringify(await current())).toContain('Changed lemon');
    await edit('Changed lemon', true);
    expect(JSON.stringify(await current())).not.toContain(lemon.id);
    await page.reload();
    await page.getByText('Track infusions').click();
    for (const n of [1, 3])
      await expect(page.getByLabel('Remove Lemon · Infusion ' + n, { exact: true })).toBeVisible();
    await page.getByText('Sign in to save').click();
    await login(page, 'github', false, true);
    await page.getByText('New tea').click();
    await page.getByLabel('Tea name').fill('Spring');
    await page.getByLabel('Tea type').selectOption({ label: 'Green' });
    await input.fill('1');
    await input.press('Enter');
    await page.getByLabel('Temperature (°C)').first().fill('83');
    await input.fill('3');
    await input.press('Enter');
    await page.getByLabel('Temperature (°C)').last().fill('90');
    await page.getByText('Save tasting').click();
    await expect(page).toHaveURL(/saved=/);
    const id = new URL(page.url()).searchParams.get('saved');
    const result = await (await page.request.get('/api/v1/tastings/' + id + '/')).json();
    expect(result.wheel).toEqual(before);
    expect(result.groups.map((g) => [g.number, g.temperature])).toEqual([
      [1, 83],
      [3, 90],
    ]);
    const link = await write(page, 'tastings/' + id + '/share/');
    const guest = await browser.newPage();
    await guest.goto(link.path);
    await expect(guest.locator('[data-selected=true]')).toHaveText('Lemon');
    await expect(guest.locator('[data-ring]')).toHaveCount(142);
    await guest.close();
  } finally {
    await edit('Lemon', false);
    await admin.close();
  }
});
