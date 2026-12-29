import { test, expect } from '@playwright/test';
import { serveCatalog } from '#storybook/static.mjs';

test.beforeEach(serveCatalog);

async function open(page, story, locale = 'en') {
  await page.goto(
    'http://catalog.local/iframe.html?viewMode=story&id=pages-administration-named-wheels--' +
      story +
      '&globals=locale:' +
      locale,
  );
  await expect(page.locator('form#named-wheel')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

const row = (page, id) => page.locator('tr[data-wheel="' + id + '"]');
const nameInput = (page) => page.locator('input[name=wheelName]');
const designs = (scope) => scope.locator('select[name=design]');
const collections = (scope) => scope.locator('select[name=collection]');

test('pending assignments stay with their own name across edits, cancel, creation and return', async ({
  page,
}) => {
  await open(page, 'edit');
  const first = row(page, 10);
  const second = row(page, 11);
  const save = page.locator('[data-save]');
  await expect(page.locator('tr[data-wheel]')).toHaveCount(11);
  await expect(designs(first)).toHaveValue('brush');
  await expect(designs(second)).toHaveValue('brush');
  await designs(first).selectOption('lotus');
  await collections(first).selectOption('TeaRoom');
  await nameInput(page).fill('Morning lotus');
  await designs(second).selectOption('ripple');
  await expect(page.locator('[data-preview=ripple]')).toHaveCount(1);
  await expect(page.locator('tr small')).toHaveCount(2);
  await page.locator('[data-cancel]').click();
  await expect(designs(second)).toHaveValue('brush');
  await expect(designs(first)).toHaveValue('lotus');
  await first.getByRole('button').press('Enter');
  await expect(nameInput(page)).toHaveValue('Morning lotus');
  await expect(page.locator('[data-preview=lotus][data-collection=TeaRoom]')).toBeVisible();
  await save.click();
  await expect(first).toContainText('Morning lotus');
  await expect(page.locator('tr small')).toHaveCount(0);
  await page.locator('[data-new]').press('Enter');
  await expect(nameInput(page)).toHaveValue('');
  await expect(designs(page)).toHaveValue('lotus');
  await expect(collections(page)).toHaveValue('TeaRoom');
  await designs(page).selectOption('citrus');
  await expect(collections(page)).toHaveValue('TeaRoom');
  await expect(save).toBeDisabled();
  await page.locator('[data-cancel]').click();
  await expect(first).toHaveAttribute('data-selected', 'true');
  await expect(page.locator('tr[data-wheel]')).toHaveCount(11);
  await page.locator('main a[href="/"]').first().click();
  await expect(page.locator('#named-wheel')).toHaveCount(0);
  await expect(page.getByRole('main').getByRole('button')).toBeVisible();
});

test.describe('named wheel creation by touch', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });

  for (const locale of ['en', 'ua', 'cs']) {
    test(
      'allow reuse of a design and collection, reject a duplicate name in ' + locale,
      async ({ page }) => {
        await open(page, 'create', locale);
        await expect(nameInput(page)).toHaveValue('');
        await expect(designs(page)).toHaveValue('brush');
        await expect(collections(page)).toHaveValue('TeaWheel');
        const save = page.locator('[data-save]');
        await nameInput(page).fill('  Morning ink  ');
        await save.tap();
        await expect(nameInput(page)).toHaveAttribute('aria-invalid', 'true');
        await nameInput(page).fill('Jasmine ink');
        await save.tap();
        await expect(page.locator('tr[data-wheel]')).toHaveCount(12);
        const selected = page.locator('tr[data-selected=true]');
        await expect(selected).toContainText('Jasmine ink');
        await expect(designs(selected)).toHaveValue('brush');
        await expect(collections(selected)).toHaveValue('TeaWheel');
        await expect(row(page, 10)).toContainText('Morning ink');
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
      },
    );
  }
});

for (const problem of ['conflict', 'interrupted']) {
  test('preserve the name and recover from ' + problem, async ({ page }) => {
    await open(page, problem);
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(nameInput(page)).toHaveValue('Jasmine');

    if (problem === 'interrupted') {
      await expect(nameInput(page)).toBeDisabled();
      await page.locator('form#named-wheel > button[type=submit]').click();
    } else {
      await expect(nameInput(page)).toBeEnabled();
      await page.locator('[data-save]').click();
    }

    await expect(page.locator('tr[data-selected=true]')).toContainText('Jasmine');
    await expect(page.getByRole('alert')).toHaveCount(0);
  });
}
