const { pattern, matches } = require('#browser/shared/api/protocol.js');
const { currentTerms, respond, reject } = require('#browser/shared/api/mocks.js');
const { test, expect } = require('#browser/shared/api/traffic.js');
const { session, choiceId } = require('#browser/shared/contracts.js');
const { fixture, roomDefault } = require('#browser/shared/fixture.js');

async function choose(page, language) {
  await button(page, language === 'UA' ? 'Switch language' : 'Змінити мову').click();
  await page.getByRole('menuitem', { name: language === 'UA' ? 'Українська' : 'English' }).click();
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
  await button(page, 'Закрити').click();
  await button(page, 'Почати дегустацію').click();
  await expect(page.getByLabel('Відстежувати проливи')).toBeVisible();
  await button(page, 'Лимон').press('Enter');
  await page.getByLabel('Відстежувати проливи').click();
  await page.getByLabel('Лимон 1', { exact: true }).check();
  await expect(
    page.getByRole('dialog').getByRole('button', { name: /Лимон.*настоїв/ }),
  ).toBeVisible();
  await button(page, 'Підтвердити').click();
  await expect(button(page, 'Увійти через Google')).toBeEnabled();
  const next = await context.newPage();
  await next.goto('/');
  await expect(button(next, 'Продовжити')).toBeVisible();
  await choose(next, 'EN');
  await page.reload();
  await expect(button(page, 'Edit infusions')).toHaveCount(0);
  await expect(page.getByLabel('Track infusions')).toBeChecked();
  await expect(button(page, 'Sign in with Google')).toBeEnabled();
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
  await button(page, 'Приватність').click();
  await button(page, 'Створити нове посилання').click();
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
  await expect(page.getByText('Private notes about plum')).toHaveCount(0);
  await page.reload();
  await expect(card(/^All infusions/)).toBeVisible();
});

test('tentative fields and applied history criteria retain their IDs and page', async ({
  page,
}) => {
  const requests = [];
  const months = [];
  await currentTerms(page);
  await page.route(pattern('session/'), (r) => respond(r, session('Owner')));
  await page.route(pattern('tea-types/'), (r) => respond(r, []));
  await page.route(matches('tastings/'), (r) => {
    if (r.request().method() !== 'GET') return r.fallback();

    const query = new URL(r.request().url()).searchParams;

    if (query.has('start')) {
      months.push(query);
      return respond(r, { total: 0, results: [], aromas: [], profile_faces: [] });
    }

    requests.push(query);

    return respond(r, {
      total: 22,
      results: [],
      profile_faces: [],
      aromas: [{ id: choiceId(1), en: 'Retired', ua: 'Знятий' }],
    });
  });
  await page.goto('/');
  await button(page, 'Next').click();
  await button(page, 'Filters').click();
  const form = page.getByRole('form');
  const aroma = form.locator('[name=aroma]');
  const name = form.locator('[name=name]');
  await aroma.selectOption(choiceId(1));
  await name.fill(' Mist ');
  await choose(page, 'UA');
  await expect(aroma).toHaveValue(choiceId(1));
  await expect(aroma.locator(':checked')).toHaveText('Знятий');
  await expect(name).toHaveValue(' Mist ');
  expect(requests.map((q) => q.get('page'))).toEqual(['1', '2']);
  expect(months).toHaveLength(1);
  await button(page, 'Застосувати').click();
  await expect(page.locator('.filters')).toContainText('Знятий');
  await choose(page, 'EN');
  await expect(page.locator('.filters')).toContainText('Retired');
  expect(requests).toHaveLength(3);
  expect(months).toHaveLength(2);
  expect(Object.fromEntries(months[1])).toMatchObject({ name: 'Mist', aroma: choiceId(1) });
  expect(Object.fromEntries(requests[2])).toMatchObject({
    name: 'Mist',
    aroma: choiceId(1),
    page: '1',
  });
});

test('staged matrix assignments survive a locale rerender and draft reload', async ({ page }) => {
  await roomDefault(page);
  await page.goto('/new-degustation');
  const guest = () => page.evaluate(() => JSON.parse(localStorage['tea.drafts']).slots.guest[0]);
  await button(page, 'Lemon').press('Enter');
  await expect(button(page, 'Remove Lemon')).toBeVisible();
  const [lemon] = Object.keys((await guest()).picks);
  await button(page, 'Rose').press('Enter');
  await page.getByLabel('Track infusions').click();
  await page.getByLabel('Lemon 1', { exact: true }).check();
  const before = await guest();
  const rose = Object.keys(before.picks).find((id) => id !== lemon);
  await page.getByLabel('Lemon 2', { exact: true }).check();
  await button(page, '16–20').click();
  await page.getByRole('checkbox', { name: /^Infusion 20 ·/ }).check();
  // The dialog traps focus, so drive the locale control directly to test a live rerender.
  await page.getByLabel('Switch language').dispatchEvent('click');
  await page.getByRole('menuitem', { name: 'Українська' }).click();
  await expect(button(page, '16–20')).toHaveAttribute('aria-pressed', 'true');
  await expect(
    page.getByText('Натисніть номер проливу, щоб вибрати всі аромати в таблиці.'),
  ).toBeVisible();
  await expect(page.getByLabel(/^Пролив 20 · Вибрано 2 з 2/)).toBeChecked();
  await expect(page.getByLabel('Лимон 20', { exact: true })).toBeChecked();
  await button(page, '1–5').click();
  await expect(page.getByLabel(/^Пролив 2 · Вибрано 1 з 2/)).toBeChecked({ indeterminate: true });
  await expect(page.getByLabel('Лимон 2', { exact: true })).toBeChecked();
  expect(await guest()).toEqual(before);
  await button(page, 'Підтвердити').click();
  await expect
    .poll(async () => (await guest()).picks)
    .toEqual({ [lemon]: [1, 2, 20], [rose]: [20] });
  const stored = await guest();
  await page.reload();
  await expect(page.getByLabel('Відстежувати проливи')).toBeChecked();
  await expect(button(page, 'Редагувати проливи')).toHaveCount(0);
  await choose(page, 'EN');
  await expect(button(page, 'Remove Lemon · Infusion 2')).toBeVisible();
  await expect(button(page, 'Remove Lemon · Infusion 20')).toBeVisible();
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
  await page.route(pattern('tastings/'), (r) => {
    if (r.request().method() !== 'POST') return r.fallback();

    requests.push(r.request().postDataJSON());
    return reject(r, 400, 'invalid');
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
  await button(page, 'Switch language').click();
  await page.getByRole('menuitem', { name: 'Čeština' }).click();
  await expect(page.getByText(/Uložení se nezdařilo/)).toBeVisible();
  await expect(page.getByLabel('Název čaje')).toHaveValue('Recovery');
  expect(await drafts()).toEqual(before);
  expect(requests).toHaveLength(1);
});

test('Czech keyboard selection persists and editing survives a language round trip', async ({
  page,
  context,
}) => {
  await roomDefault(page);
  await page.goto('/');
  // The header can appear before hydration. Wait for the resolved guest session.
  await expect(button(page, 'Start a degustation')).toBeEnabled();
  const globe = button(page, 'Switch language');
  await globe.press('Enter');
  const items = page.getByRole('menuitem');
  await expect(items).toHaveText(['English✓', 'Українська', 'Čeština']);
  await expect(items.first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(globe).toBeFocused();
  await globe.press('Space');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(button(page, 'Změnit jazyk')).toBeFocused();
  await expect(page.locator('html')).toHaveAttribute('lang', 'cs');
  const draft = () => page.evaluate(() => localStorage.getItem('tea.drafts'));
  expect(await draft()).toBeNull();
  await page.reload();
  await button(page, 'Zahájit degustaci').click();
  await page.getByLabel('Sledovat nálevy').click();
  await expect(page.getByLabel('Číslo nálevu')).toBeVisible();
  await button(page, 'Limetka').press('3');
  await button(page, 'Vápno').press('2');
  await expect(page.locator('.tray [data-intensity]')).toHaveCount(2);
  const before = await draft();
  const next = await context.newPage();
  await next.goto('/');
  await expect(button(next, 'Pokračovat')).toBeVisible();
  await next.close();
  await page.getByRole('tab', { name: 'Chuťový profil' }).click();
  await button(page, 'Změnit jazyk').click();
  await page.getByRole('menuitem', { name: 'Українська' }).click();
  await expect(page.getByRole('tab', { name: 'Профіль смаку' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await choose(page, 'EN');
  await expect(page.getByRole('tab', { name: 'Taste profile' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await page.getByRole('tab', { name: 'Taste evolution 3D' }).click();
  const scene = page.locator('[data-ready="3d"]');
  await expect(scene).toBeVisible();
  await page
    .getByRole('table')
    .getByRole('button', { name: /Lime.*Intensity 3/ })
    .click();
  await scene.locator('canvas[role=img]').press('ArrowRight');
  await scene.locator('canvas[role=img]').press('=');
  await expect(scene).toHaveAttribute('data-zoom', '1.18');
  const angle = await scene.getAttribute('data-angle');
  await button(page, 'Switch language').click();
  await page.getByRole('menuitem', { name: 'Čeština' }).click();
  await expect(page.locator('tr[data-trace=true] th')).toContainText('Limetka');
  await expect(page.locator('tr[data-trace=true] td button')).toHaveAccessibleName(
    /Limetka · 1. nálev · Intenzita 3 z 5 · Výrazný tón/,
  );
  await expect(scene).toHaveAttribute('data-zoom', '1.18');
  await expect(scene).toHaveAttribute('data-angle', angle);
  expect(await draft()).toEqual(before);
});

test('Czech recovers a legacy wheel after reconnect and reuses its labels offline', async ({
  page,
}) => {
  // Only legacy publications can predate the Czech labels.
  await roomDefault(page);
  await page.goto('/new-degustation');
  await button(page, 'Lemon').press('3');
  await expect(page.locator('.tray [data-intensity]')).toHaveText('3');
  const { before, id } = await page.evaluate(() => {
    const data = JSON.parse(localStorage['tea.drafts']);
    const { wheel } = data.slots.guest[0];
    const before = JSON.stringify(data, (key, value) => (key === 'cs' ? undefined : value));
    localStorage.setItem('tea.drafts', before);
    localStorage.setItem('tea.language', 'cs');
    return { before, id: wheel.id };
  });
  const draft = () => page.evaluate(() => localStorage.getItem('tea.drafts'));
  let online = false;
  let requests = 0;
  await page.route(pattern('wheels/' + id + '/'), (route) => {
    requests++;
    return online ? route.continue() : route.abort();
  });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.reload();
  await expect(button(page, 'Zkusit znovu')).toBeInViewport({ ratio: 1 });
  await expect(button(page, 'Lemon')).toBeAttached();
  expect(await draft()).toBe(before);
  online = true;
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect(button(page, 'Citron')).toBeAttached();
  await expect(button(page, 'Zkusit znovu')).toHaveCount(0);
  expect(await draft()).toBe(before);
  const completed = requests;
  online = false;
  await page.reload();
  await expect(button(page, 'Citron')).toBeAttached();
  expect(requests).toBe(completed);
  expect(await draft()).toBe(before);
});
