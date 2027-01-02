const { pattern } = require('#browser/shared/api/protocol.js');
const { enableStyles } = require('#browser/profile/styleFlag.js');
const { test, expect } = require('#browser/shared/api/traffic.js');
const { login } = require('#browser/shared/login.js');
const { read } = require('#browser/shared/fixture.js');

async function setEnabled(control, checked) {
  if ((await control.isChecked()) !== checked) await control.click();

  await expect(control).toBeChecked({ checked });
}

async function openCatalog(page, newPage) {
  const admin = await newPage();
  const shino = admin.getByRole('switch', { name: 'Shino' });
  const minimal = admin.getByRole('switch', { name: 'Glazed Cup' });
  await admin.goto('/admin/tea/wheel/');
  await admin.locator('#id_username').fill('browser-admin');
  await admin.locator('#id_password').fill(process.env.TEST_ADMIN_PASSWORD);
  await admin.getByRole('button', { name: 'Log in' }).click();
  await admin.getByRole('link', { name: 'Wheel availability' }).click();
  await expect(admin.getByRole('switch')).toHaveCount(9, { timeout: 15_000 });
  const image = admin.locator('li[data-id] [style*="minimalist.webp"]');
  await expect(image).toBeVisible();
  await expect(shino).toBeDisabled();
  await expect(admin.getByRole('status').filter({ hasText: ' / ' })).toContainText('9 / 9');

  const trigger = page.locator('[data-trigger=gallery]');
  const gallery = page.getByRole('dialog');
  const draft = () => page.evaluate(() => localStorage.getItem('tea.drafts'));
  await enableStyles(page);
  await page.goto('/new-degustation');
  await expect(trigger).toHaveAccessibleName(/Shino/);
  await page.locator('[data-ring=outer][aria-label=Lemon]').press('3');
  await expect(page.locator('.tray [data-intensity]')).toHaveText('3');
  const before = await draft();
  expect(before).toBeTruthy();

  return { admin, minimal, shino, trigger, gallery, before, draft };
}

test('Cloudy Mountains stays pinned after hiding, a default change and a lost session', async ({
  page,
  newPage,
}) => {
  test.skip(!process.env.MOCK_OAUTH || !process.env.TEST_ADMIN_PASSWORD);
  test.setTimeout(60_000);

  const { admin, shino, trigger, gallery, before, draft } = await openCatalog(page, newPage);
  const cloudy = admin.getByRole('switch', { name: 'Cloudy Mountains' });
  try {
    await admin.getByRole('button', { name: 'Set as default · Cloudy Mountains' }).click();
    await expect(cloudy).toBeDisabled();
    const guest = await newPage();
    await guest.goto('/');
    await expect(guest.locator('[data-guest-journey] [data-wheel=shino]')).toBeVisible();
    await expect(guest.locator('[data-trigger=gallery]')).toHaveCount(0);
    await guest.getByRole('button', { name: 'Start tasting', exact: true }).click();
    await guest.waitForURL(/new-degustation/);
    await expect(guest.locator('svg[data-artwork=cloudy-mountains]')).toBeVisible();
    await expect(trigger).toHaveAccessibleName(/Shino/);
    expect(await draft()).toBe(before);
    await admin.getByRole('button', { name: 'Set as default · Shino' }).click();
    await expect(shino).toBeDisabled();
    await guest.locator('[data-ring=outer][aria-label=Lemon]').press('3');
    await expect(guest.locator('.tray [data-intensity]')).toHaveText('3');
    const pinned = await guest.evaluate(() => localStorage.getItem('tea.drafts'));
    expect(JSON.parse(pinned).slots.guest[0].wheel.revision).toBe(4);
    await setEnabled(cloudy, false);
    await guest.reload();
    await expect(guest.locator('svg[data-artwork=cloudy-mountains]')).toBeVisible();
    await expect(guest.locator('[data-trigger=gallery]')).toHaveCount(0);
    await expect(guest.locator('.tray [data-intensity]')).toHaveText('3');
    expect(await guest.evaluate(() => localStorage.getItem('tea.drafts'))).toBe(pinned);
    await trigger.click();
    await expect(gallery.locator('[data-choose]')).toHaveCount(3);
    await expect(gallery.locator('[data-choose=cloudy-mountains]')).toHaveCount(0);
    await guest.route(pattern('session/'), (route) => route.abort());
    await guest.reload();
    await expect(guest.getByText('Retry session')).toBeVisible();
    await expect(guest.locator('[data-trigger=gallery]')).toHaveCount(0);
    expect(await guest.evaluate(() => localStorage.getItem('tea.drafts'))).toBe(pinned);
    await page.keyboard.press('Escape');
  } finally {
    await setEnabled(cloudy, true);

    if (await shino.isEnabled()) {
      await admin.getByRole('button', { name: 'Set as default · Shino' }).click();
      await expect(shino).toBeDisabled();
    }
  }
});

test('administrator switches update the picker without replacing a tasting', async ({
  page,
  newPage,
}) => {
  test.skip(!process.env.MOCK_OAUTH || !process.env.TEST_ADMIN_PASSWORD);
  test.setTimeout(60_000);

  const { admin, minimal, trigger, gallery, before, draft } = await openCatalog(page, newPage);
  const shino = admin.getByRole('switch', { name: 'Shino' });
  const room = admin.getByRole('switch', { name: 'Tea Room' });
  const ripple = admin.getByRole('switch', { name: /Ripple pools/ });
  const brush = admin.getByRole('switch', { name: /Ink currents/ });
  const folds = admin.getByRole('switch', { name: /Mountain fan/ });
  try {
    await setEnabled(room, false);
    await setEnabled(ripple, false);
    await admin.reload();
    await expect(admin.getByRole('status').filter({ hasText: ' / ' })).toContainText('7 / 9');
    await trigger.click();
    await expect(gallery.locator('[data-choose]')).toHaveCount(3);
    await expect(gallery.locator('[data-choose=citrus]')).toBeVisible();
    await expect(gallery.locator('[data-choose=cloudy-mountains]')).toBeVisible();
    await expect(gallery.locator('[data-choose=shino]')).toBeVisible();
    await expect(gallery.locator('[data-choose=room],[data-style=ripple]')).toHaveCount(0);
    await expect(gallery).not.toContainText(/Tea Room|T room|Minimalist/i);
    await gallery.locator('[data-style=brush]').click();
    await expect(gallery.getByRole('tab', { name: 'Full wheel', exact: true })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(gallery.locator('[data-sample]')).toHaveCount(0);
    await expect(gallery.locator('[data-sample=ripple-pools]')).toHaveCount(0);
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
    await expect(gallery.locator('[data-style=minimalist],[data-style=shino]')).toHaveCount(0);
    await expect(gallery.locator('[data-style]')).toHaveCount(4);
    await page.keyboard.press('Escape');
    await expect(trigger).toHaveAccessibleName(/Shino/);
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
    await expect(page.locator('[data-saved-wheel=shino]')).toBeVisible();
    await expect(page.locator('.tray [data-intensity]')).toHaveText('3');
    await expect(trigger).toHaveCount(0);
  } finally {
    await admin.goto('/admin/tea/wheel/availability/');
    await setEnabled(minimal, true);

    await setEnabled(shino, true);

    if (await shino.isEnabled()) {
      await admin.getByRole('button', { name: 'Set as default · Shino' }).click();
      await expect(shino).toBeDisabled();
    }

    await setEnabled(room, true);
    await setEnabled(ripple, true);
    await setEnabled(brush, true);
    await setEnabled(folds, true);
    await expect(admin.getByRole('status').filter({ hasText: ' / ' })).toContainText('9 / 9');
  }
});
