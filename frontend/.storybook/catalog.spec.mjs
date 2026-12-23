import { serveCatalog } from './static.mjs';
import { test, expect } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { missingStories } from './coverage.mjs';

const root = resolve('storybook-static');
const entries = Object.values(JSON.parse(readFileSync(resolve(root, 'index.json'))).entries).filter(
  (e) => e.type === 'story',
);

test('public visual exports have indexed component stories', () => {
  expect(entries.length).toBeGreaterThan(0);
  expect(missingStories(entries), 'Missing production references').toEqual([]);
  expect(
    missingStories(entries, resolve('design-system/overlays.tsx')),
    'Missing overlay references',
  ).toEqual([]);
});

async function violations(page) {
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  return result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]);
}

test('guardrails detect missing components and unnamed controls', async ({ page }) => {
  expect(missingStories([])).toContain('Button');
  await page.setContent(
    '<html lang="en"><title>Control</title><body><button></button></body></html>',
  );
  expect((await violations(page)).map(([id]) => id)).toContain('button-name');
  await page.locator('button').evaluate((el) => (el.textContent = 'Save'));
  expect(await violations(page)).toEqual([]);
});

test.beforeEach(serveCatalog);
for (const story of entries) {
  test(story.title + ' / ' + story.name, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto('http://catalog.local/iframe.html?viewMode=story&id=' + story.id);
    await expect(page.locator('#storybook-root')).toBeVisible();
    await expect(page.locator('.sb-show-errordisplay')).toHaveCount(0);
    // Measure contrast after the profile's entrance fade has completed.
    if (story.id === 'pages-history--profile') {
      await expect(page.locator('.account')).toHaveCSS('opacity', '1');
    }
    // The assignment stories open a dialog from their play function.
    if (story.id.startsWith('pages-live-tasting-assign-infusions--')) {
      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await expect(dialog.locator('..')).toHaveCSS('opacity', '1');
    }
    expect(await violations(page)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('same fixture switches from English desktop to Ukrainian phone', async ({ page }) => {
  for (const [locale, width, height, label] of [
    ['en', 1440, 900, 'Tasting details'],
    ['ua', 390, 844, 'Деталі дегустації'],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(
      'http://catalog.local/iframe.html?viewMode=story&id=foundations-tokens--palette&globals=locale:' +
        locale,
    );
    await expect(page.getByText(label, { exact: true })).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem('tea.drafts'))).toBeNull();
  }
});

test('board 9 fits, fields edit, removals reset, and Escape restores focus', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 3200 });
  await page.goto(
    'http://catalog.local/iframe.html?viewMode=story&id=foundations-tokens--overview',
  );
  const board = page.getByRole('main');
  await expect(board).toBeVisible();
  expect(await board.boundingBox()).toMatchObject({ width: 1440, height: 3200 });
  const field = page.getByLabel('Tea name');
  await field.fill('Lishan');
  await expect(field).toHaveValue('Lishan');
  await page.getByRole('button', { name: 'Remove Berries' }).click();
  await page.getByRole('button', { name: 'Restore', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Remove Berries' })).toBeVisible();
  const menu = page.getByRole('button', { name: 'Open menu', expanded: false });
  await menu.click();
  await expect(page.getByRole('menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
});
test('keyboard focus and pointer hover use production states', async ({ page }) => {
  await page.goto('http://catalog.local/iframe.html?viewMode=story&id=atoms--button');
  const save = page.getByRole('button', { name: 'Save' }).first();
  await expect(save).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(save).toBeFocused();
  await expect(save).toHaveCSS('outline-style', 'solid');
  await save.hover();
  await expect(save).not.toHaveCSS('box-shadow', 'none');
});
