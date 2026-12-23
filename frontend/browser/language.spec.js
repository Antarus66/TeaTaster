const { test, expect } = require('@playwright/test');
const { fixture } = require('./fixture');

async function choose(page, language) {
  await page.getByLabel(language === 'UA' ? 'Switch language' : 'Змінити мову').click();
  await page.getByRole('menuitem', { name: language }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', language === 'UA' ? 'uk' : 'en');
  await page.locator('#basic-menu').waitFor({ state: 'hidden' });
  await expect(page.locator('body')).not.toContainText(
    /\b(?:ui|navbar|degustation|aromas)\.\w+|{{\w+}}/,
  );
}

const button = (page, name) => page.getByRole('button', { name, exact: true });

test('language persists through reload, another tab and switching back', async ({
  page,
  context,
}) => {
  await page.goto('/');
  await choose(page, 'UA');
  await page.reload();
  await button(page, 'Увійти').click();
  await expect(button(page, 'Увійти через GitHub')).toBeVisible();
  await button(page, 'Скасувати').click();
  await button(page, 'Почати дегустацію').click();
  await page.getByLabel('Відстежувати проливи').click();
  await expect(page.getByLabel('Відстежувати проливи')).toBeChecked();
  await button(page, 'Лимон').press('Enter');
  await button(page, 'Редагувати проливи').click();
  const matrix = page.getByRole('dialog', { name: 'Призначити настої' });
  await expect(matrix.getByRole('button', { name: /Лимон.*настоїв/ })).toBeVisible();
  await button(page, 'Підтвердити').click();
  await expect(button(page, 'Увійдіть для збереження')).toBeEnabled();
  const next = await context.newPage();
  await next.goto('/');
  await expect(button(next, 'Продовжити')).toBeVisible();
  await choose(next, 'EN');
  await page.reload();
  await expect(button(page, 'Edit infusions')).toBeVisible();
  await expect(button(page, 'Sign in to save')).toBeEnabled();
});

test('an invalid preference or denied storage does not prevent language switching', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem('tea.language', 'unsupported');
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'tea.language') throw new Error('blocked');
      return write.call(this, key, value);
    };
  });
  await page.goto('/');
  await expect(button(page, 'Start a degustation')).toBeVisible();
  await choose(page, 'UA');
  await expect(button(page, 'Почати дегустацію')).toBeVisible();
});

test('account, saved tasting, sharing and public controls follow the saved language', async ({
  page,
}) => {
  test.skip(!process.env.MOCK_OAUTH);
  const { path, name, get, id } = await fixture(page);
  const saved = await get('tastings/' + id + '/');
  await choose(page, 'UA');
  await expect(button(page, 'Фільтри')).toBeVisible();
  await page.getByLabel('Відкрити меню').click();
  await page.getByRole('link', { name: 'Мої чаї' }).click();
  await expect(button(page, 'Додати чай')).toBeVisible();
  await page.goto('/new-degustation');
  await button(page, 'Лимон').press('Enter');

  await expect(button(page, 'Зберегти дегустацію')).toBeVisible();
  await page.goto(path);
  await expect(button(page, 'Редагувати дані')).toBeVisible();
  await button(page, 'Поділитися').click();
  await button(page, 'Отримати постійне посилання').click();
  const url = await page.getByLabel('Публічне посилання', { exact: true }).inputValue();
  await expect(button(page, 'Скопіювати посилання')).toBeVisible();
  await page.goto(url);
  const card = (name) => page.getByRole('button', { name });
  await expect(card(/^Усі проливи/)).toBeVisible();
  await expect(page.getByRole('heading', { name })).toBeVisible();
  await expect(page.locator('time')).toContainText(/\d{2}:\d{2}:\d{2}/);
  await card(/^Пролив 1/).click();
  const selected = page.locator('[data-selected=true]');
  await expect(selected).toHaveAttribute('data-id', saved.groups[0].picks[0]);
  await expect(selected).toHaveText('Лимон');
  await choose(page, 'EN');
  await expect(card(/^Infusion 1/)).toHaveAttribute('aria-pressed', 'true');
  await expect(selected).toHaveAttribute('data-id', saved.groups[0].picks[0]);
  await expect(selected).toHaveText('Lemon');
  await expect(page.getByText('Plum')).toBeVisible();
  await page.reload();
  await expect(card(/^All infusions/)).toBeVisible();
});

test('tentative fields and applied history criteria retain their IDs and page', async ({
  page,
}) => {
  const requests = [];
  await page.route('**/api/v1/session/', (r) =>
    r.fulfill({ json: { user: { id: 'test', name: 'Owner' } } }),
  );
  await page.route('**/api/v1/tea-types/', (r) => r.fulfill({ json: [] }));
  await page.route('**/api/v1/tastings/?*', (r) => {
    requests.push(new URL(r.request().url()).searchParams);
    return r.fulfill({
      json: { total: 22, results: [], aromas: [{ id: 'pinned', en: 'Retired', ua: 'Знятий' }] },
    });
  });
  await page.goto('/');
  await button(page, 'Next').click();
  await button(page, 'Filters').click();
  const form = page.getByRole('form');
  const aroma = form.locator('[name=aroma]');
  const name = form.locator('[name=name]');
  await aroma.selectOption('pinned');
  await name.fill(' Mist ');
  await choose(page, 'UA');
  await expect(aroma).toHaveValue('pinned');
  await expect(aroma.locator(':checked')).toHaveText('Знятий');
  await expect(name).toHaveValue(' Mist ');
  expect(requests.map((q) => q.get('page'))).toEqual(['1', '2']);
  await button(page, 'Застосувати').click();
  await expect(page.locator('.filters')).toContainText('Знятий');
  await choose(page, 'EN');
  await expect(page.locator('.filters')).toContainText('Retired');
  expect(requests).toHaveLength(3);
  expect(Object.fromEntries(requests[2])).toMatchObject({
    name: 'Mist',
    aroma: 'pinned',
    page: '1',
  });
});

test('staged matrix assignments survive a locale rerender and draft reload', async ({
  page,
}) => {
  await page.goto('/new-degustation');
  await page.getByLabel('Track infusions').click();
  await expect(page.getByLabel('Track infusions')).toBeChecked();
  await button(page, 'Lemon').press('Enter');
  await button(page, 'Edit infusions').click();
  const guest = () =>
    page.evaluate(() => JSON.parse(localStorage['tea.drafts']).slots.guest[0]);
  const before = await guest();
  const [lemon] = Object.keys(before.picks);
  await page.getByLabel('Lemon 2', { exact: true }).check();
  await button(page, '16–20').click();
  await page.getByLabel('Lemon 20', { exact: true }).check();
  // The dialog traps focus, so drive the locale control directly to test a live rerender.
  await page.getByLabel('Switch language').dispatchEvent('click');
  await page.getByRole('menuitem', { name: 'UA' }).click();
  await expect(button(page, '16–20')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByLabel('Лимон 20', { exact: true })).toBeChecked();
  await button(page, '1–5').click();
  await expect(page.getByLabel('Лимон 2', { exact: true })).toBeChecked();
  expect(await guest()).toEqual(before);
  await button(page, 'Підтвердити').click();
  await expect.poll(async () => (await guest()).picks).toEqual({ [lemon]: [1, 2, 20] });
  const stored = await guest();
  await page.reload();
  await expect(button(page, 'Редагувати проливи')).toBeVisible();
  await choose(page, 'EN');
  await button(page, 'Edit infusions').click();
  await expect(page.getByLabel('Lemon 2', { exact: true })).toBeChecked();
  await button(page, '16–20').click();
  await expect(page.getByLabel('Lemon 20', { exact: true })).toBeChecked();
  expect(await guest()).toEqual(stored);
});

test('rejected save changes language without re-submission or data loss', async ({ page }) => {
  test.skip(!process.env.MOCK_OAUTH);
  await fixture(page);
  await page.goto('/new-degustation');
  await button(page, 'Lemon').press('Enter');
  await button(page, 'New tea').click();
  await page.getByLabel('Tea name').fill('Recovery');
  await page.getByLabel('Tea type').selectOption({ label: 'Green' });
  const requests = [];
  await page.route('**/api/v1/tastings/', (r) => {
    requests.push(r.request().postDataJSON());
    return r.fulfill({ status: 400, json: { detail: 'invalid' } });
  });
  await button(page, 'Save tasting').click();
  await expect(page.getByText(/Could not save/)).toBeVisible();
  const drafts = () => page.evaluate(() => localStorage['tea.drafts']);
  const before = await drafts();
  await choose(page, 'UA');
  await expect(page.getByText(/Не вдалося зберегти/)).toBeVisible();
  await expect(page.getByLabel('Назва чаю')).toHaveValue('Recovery');
  await choose(page, 'EN');
  await expect(page.getByLabel('Tea name')).toHaveValue('Recovery');
  expect(await drafts()).toEqual(before);
  expect(requests).toHaveLength(1);
});
