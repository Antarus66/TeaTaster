const { test, expect } = require('@playwright/test');
const { fixture } = require('./fixture');

async function choose(page, language) {
  await page.getByLabel(language === 'UA' ? 'Switch language' : 'Змінити мову').click();
  await page.getByRole('menuitem', { name: language }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', language === 'UA' ? 'uk' : 'en');
  await page.locator('#basic-menu').waitFor({ state: 'hidden' });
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
  await expect(button(page, 'Прибрати Лимон')).toBeVisible();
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
  const { path } = await fixture(page);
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
  await expect(button(page, 'Усі проливи')).toBeVisible();
  await choose(page, 'EN');
  await page.reload();
  await expect(button(page, 'All infusions')).toBeVisible();
});
