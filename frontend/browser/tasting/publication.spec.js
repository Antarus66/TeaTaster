const { test, expect } = require('#browser/shared/api/traffic.js');
const { login } = require('#browser/shared/login.js');
const { read, issue } = require('#browser/shared/fixture.js');

const languages = [
  ['Switch language', 'Українська', 'Лимон'],
  ['Змінити мову', 'English', 'Lemon'],
  ['Switch language', 'Čeština', 'Citron'],
];

async function checkPinnedNames(view, check) {
  for (const [trigger, name, label] of languages) {
    await view.getByLabel(trigger).click();
    await view.getByRole('menuitem', { name }).click();
    await view.locator('#basic-menu').waitFor({ state: 'hidden' });
    await check(label);
  }
}

async function checkLemonGap(view) {
  await view.getByRole('tab', { name: 'Taste evolution 3D' }).click();
  await view.locator('tr th button').filter({ hasText: 'Lemon' }).click();
  await expect(view.locator('tr[data-trace=true] td button')).toHaveCount(2);
  await expect(view.locator('[data-ready="3d"]')).toHaveAttribute('data-links', '0');
  await view.getByRole('tab', { name: 'Full wheel' }).click();
}

async function checkSavedResult(view) {
  await checkLemonGap(view);
  await checkPinnedNames(view, async (label) => {
    await expect(view.locator('[data-selected=true]')).toHaveText(label);
    await expect(view.locator('.tray [data-intensity]')).toHaveText(['4', '2']);
  });
}

// Run only in a disposable Compose project. Publication appends immutable versions.
test('admin publication during a guest tasting preserves the historical public result', async ({
  page,
  newPage,
}) => {
  test.skip(!process.env.MOCK_OAUTH || !process.env.TEST_ADMIN_PASSWORD);

  // Three admin publications and separate owner and visitor journeys.
  test.setTimeout(60_000);
  page.setDefaultTimeout(10_000);
  const admin = await newPage();
  const current = () => read(page, 'wheels/current/');
  const setDefault = async (name) => {
    await admin.goto('/admin/tea/wheel/');
    const row = admin
      .locator('#result_list tr')
      .filter({ has: admin.getByText(name, { exact: true }) });
    await row.locator('[name=_selected_action]').check();
    await admin.locator('[name=action]').selectOption('set_default');
    await admin.locator('button[name=index]').click();
    await expect(admin.locator('.success')).toBeVisible();
    expect((await current()).edition.name).toBe(name);
  };
  expect((await current()).edition.name).toBe('Shino');
  const edit = async (id, label, retired) => {
    await admin.goto('/admin/tea/catalognode/' + id + '/change/');
    await admin.locator('#id_en').fill(label);
    await admin.locator('#id_cs').fill(label === 'Lemon' ? 'Citron' : 'Citronová kůra');
    await admin.locator('#id_retired').setChecked(retired);
    await admin.locator('[name=_save]').click();
    await expect(admin.locator('.success')).toBeVisible();
  };
  await admin.goto('/admin/login/');
  await admin.locator('#id_username').fill('browser-admin');
  await admin.locator('#id_password').fill(process.env.TEST_ADMIN_PASSWORD);
  await admin.getByRole('button', { name: 'Log in' }).click();
  let lemon;
  await setDefault('Tea Room');
  try {
    const { alternatives, previews, premium_order, ...before } = await current();

    if (premium_order) {
      expect(premium_order).toEqual([
        'minimal',
        'lotus',
        'ink-currents',
        'ripple-pools',
        'mountain-fan',
      ]);
    }

    expect(previews).toEqual([]);
    expect(alternatives.map((option) => option.key)).toEqual([
      'shino',
      'minimal',
      'room',
      'lotus',
      'cloudy-mountains',
      'citrus',
      'ink-currents',
      'ripple-pools',
      'mountain-fan',
    ]);
    expect(before.edition.key).toBe('room');
    lemon = before.root.children
      .find((n) => n.en === 'Fruits')
      .children[0].children.find((n) => n.en === 'Lemon');
    await page.goto('/new-degustation');
    await page.getByText('Track infusions').click();
    await expect(page.getByLabel('Track infusions')).toBeChecked();
    const lemonLeaf = page.getByLabel('Lemon', { exact: true });
    const levels = page.locator('.tray [data-intensity]');
    await lemonLeaf.press('4');
    await expect(levels).toHaveText('4');
    const input = page.getByLabel('Infusion number');
    await input.fill('3');
    await input.press('Enter');
    await expect(page.getByText('Infusion 3 · current', { exact: true })).toBeVisible();
    await lemonLeaf.press('2');
    await expect(levels).toHaveText(['4', '2']);
    await checkLemonGap(page);
    await page.getByText('Track infusions').click();
    await expect(page.getByText('Edit infusions')).toHaveCount(0);
    await edit(lemon.id, 'Changed lemon', false);
    expect(JSON.stringify(await current())).toContain('Changed lemon');
    expect(JSON.stringify(await current())).toContain('Citronová kůra');
    await edit(lemon.id, 'Changed lemon', true);
    expect(JSON.stringify(await current())).not.toContain(lemon.id);
    await page.reload();
    await page.getByText('Track infusions').click();
    await expect(levels).toHaveText(['4', '2']);

    for (const n of [1, 3]) {
      await expect(page.getByLabel('Remove Lemon · Infusion ' + n)).toBeVisible();
    }

    await login(page, 'github', false, 'details');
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
    const result = await read(page, 'tastings/' + id + '/');
    expect(result.wheel).toEqual(before);
    expect(result.groups.map((g) => g.intensities[lemon.id])).toEqual([4, 2]);
    expect(result.groups.map((g) => [g.number, g.temperature])).toEqual([
      [1, 83],
      [3, 90],
    ]);
    const link = await issue(page, 'tastings/' + id + '/');
    const guest = await newPage();
    guest.setDefaultTimeout(10_000);
    await guest.goto(link.path);
    await expect(guest.locator('[data-selected=true]')).toHaveText('Lemon');
    await expect(guest.locator('[data-ring]')).toHaveCount(142);
    await expect(guest.locator('.tray [data-intensity]')).toHaveText(['4', '2']);
    const requests = [];
    guest.on('request', (req) => {
      if (req.url().includes('/api/')) requests.push(req.url());
    });
    await checkSavedResult(guest);
    expect(requests.filter((url) => !url.includes('/public/tastings/'))).toEqual([]);
    await guest.close();
    await page.goto('/');
    const card = page
      .locator('.record')
      .filter({ has: page.locator('a[href="/tastings/' + id + '"]') });
    await expect(card).toContainText('Lemon');
    await expect(card.locator('[data-ready="3d"], [data-links]')).toHaveCount(0);
    await page.getByRole('button', { name: 'Filters', exact: true }).click();
    const aroma = page.getByRole('form').locator('[name=aroma]');
    await aroma.selectOption(lemon.id);
    await checkPinnedNames(page, async (label) => {
      await expect(card).toContainText(label);
      await expect(aroma).toHaveValue(lemon.id);
      await expect(aroma.locator(':checked')).toHaveText(label);
    });
    await page.getByLabel('Změnit jazyk').click();
    await page.getByRole('menuitem', { name: 'English' }).click();
    await expect(card).toContainText('Lemon');
    await page.goto('/tastings/' + id);
    await expect(page.locator('[data-selected=true]')).toHaveText('Lemon');
    await checkSavedResult(page);
    await page.getByRole('button', { name: 'Ochutnat znovu' }).click();
    await expect(page.locator('[data-ring]')).toHaveCount(141);
    await expect(page.getByLabel('Citron', { exact: true })).toHaveCount(0);
  } finally {
    try {
      if (lemon) await edit(lemon.id, 'Lemon', false);
    } finally {
      await setDefault('Shino');
    }
    await admin.close();
  }
});
