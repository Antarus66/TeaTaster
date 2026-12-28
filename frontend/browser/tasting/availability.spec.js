const { enableStyles } = require('#browser/profile/styleFlag.js');
const { test, expect } = require('#browser/shared/api/traffic.js');
const { login } = require('#browser/shared/login.js');
const { read } = require('#browser/shared/fixture.js');

test('administrator switches update the picker without replacing a tasting', async ({
  page,
  newPage,
}) => {
  test.skip(!process.env.MOCK_OAUTH || !process.env.TEST_ADMIN_PASSWORD);
  test.setTimeout(60_000);

  const admin = await newPage();
  const minimal = admin.getByRole('switch', { name: 'Glazed Cup' });
  const room = admin.getByRole('switch', { name: 'Tea Room' });
  const shino = admin.getByRole('switch', { name: 'Shino' });
  const ripple = admin.getByRole('switch', { name: /Ripple pools/ });
  const brush = admin.getByRole('switch', { name: /Brush wakes/ });
  const folds = admin.getByRole('switch', { name: /Paper folds/ });
  const trigger = page.locator('[data-trigger=gallery]');
  const gallery = page.getByRole('dialog');
  const draft = () => page.evaluate(() => localStorage.getItem('tea.drafts'));
  async function setEnabled(control, checked) {
    if ((await control.isChecked()) !== checked) await control.click();

    await expect(control).toBeChecked({ checked });
  }

  await admin.goto('/admin/tea/wheel/');
  await admin.locator('#id_username').fill('browser-admin');
  await admin.locator('#id_password').fill(process.env.TEST_ADMIN_PASSWORD);
  await admin.getByRole('button', { name: 'Log in' }).click();
  await admin.getByRole('link', { name: 'Wheel availability' }).click();
  await expect(admin.getByRole('switch')).toHaveCount(8);
  await expect(admin.locator('svg[data-flowing=true]')).toBeVisible();
  await expect(minimal).toBeDisabled();
  await expect(admin.getByRole('status')).toContainText('8 / 8');

  await enableStyles(page);
  await page.goto('/new-degustation');
  await expect(trigger).toHaveAccessibleName(/Glazed Cup/);
  await page.locator('[data-ring=outer][aria-label=Lemon]').press('3');
  await expect(page.locator('.tray [data-intensity]')).toHaveText('3');
  const before = await draft();
  expect(before).toBeTruthy();

  try {
    await setEnabled(room, false);
    await setEnabled(ripple, false);
    await admin.reload();
    await expect(admin.getByRole('status')).toContainText('6 / 8');
    await trigger.click();
    await expect(gallery.locator('[data-choose]')).toHaveCount(4);
    await expect(gallery.locator('[data-choose=citrus]')).toBeVisible();
    await expect(gallery.locator('[data-choose=shino]')).toBeVisible();
    await expect(gallery.locator('[data-choose=room],[data-style=ripple]')).toHaveCount(0);
    await expect(gallery).not.toContainText(/Tea Room|T room|Minimalist/i);
    await gallery.locator('[data-style=brush]').click();
    await expect(gallery.locator('[data-sample]')).toHaveCount(2);
    await expect(gallery.locator('[data-sample=ripple]')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(gallery).toHaveCount(0);

    await setEnabled(room, true);
    await admin.getByRole('button', { name: 'Set as default · Tea Room' }).click();
    await expect(room).toBeDisabled();
    await setEnabled(minimal, false);
    await setEnabled(shino, false);
    await setEnabled(brush, false);
    await setEnabled(folds, false);
    expect((await read(page, 'wheels/current/')).edition.name).toBe('Tea Room');
    await trigger.click();
    await expect(gallery.locator('[data-choose=room]')).toBeVisible();
    await expect(gallery.locator('[data-choose=minimal],[data-choose=shino],h3')).toHaveCount(0);
    await expect(gallery.locator('[data-style]')).toHaveCount(3);
    await page.keyboard.press('Escape');
    await expect(trigger).toHaveAccessibleName(/Glazed Cup/);
    expect(await draft()).toBe(before);

    await login(page);
    await page.getByText('New tea', { exact: true }).click();
    await page.getByLabel('Tea name').fill('Hidden wheel ' + Date.now());
    await page.getByLabel('Tea type').selectOption({ label: 'Green' });
    await page.getByText('Save tasting', { exact: true }).click();
    await expect(page).toHaveURL(/saved=/);
    const id = new URL(page.url()).searchParams.get('saved');
    const result = await read(page, 'tastings/' + id + '/');
    expect(result.wheel.id).toBe(JSON.parse(before).slots.guest[0].wheel.id);
    expect(result.wheel.previews).toBeUndefined();
    await page.goto('/tastings/' + id);
    await expect(page.locator('[data-saved-wheel=minimal]')).toBeVisible();
    await expect(page.locator('.tray [data-intensity]')).toHaveText('3');
    await expect(trigger).toHaveCount(0);
  } finally {
    await admin.goto('/admin/tea/wheel/availability/');
    await setEnabled(minimal, true);

    if (await minimal.isEnabled()) {
      await admin.getByRole('button', { name: 'Set as default · Glazed Cup' }).click();
      await expect(minimal).toBeDisabled();
    }

    await setEnabled(room, true);
    await setEnabled(shino, true);
    await setEnabled(ripple, true);
    await setEnabled(brush, true);
    await setEnabled(folds, true);
    await expect(admin.getByRole('status')).toContainText('8 / 8');
  }
});
