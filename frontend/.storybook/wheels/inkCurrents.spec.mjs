import { expect, test } from '@playwright/test';
import { serveCatalog } from '#storybook/static.mjs';

test.beforeEach(serveCatalog);
test.use({ hasTouch: true, viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });

async function open(page) {
  await page.goto(
    'http://catalog.local/iframe.html?viewMode=story&id=organisms-aroma-circle-ink-currents--flowing-labels',
  );
  const band = page.locator('[data-ink-bands] [data-category=group-2-0]');
  await expect(band).toHaveAttribute('aria-haspopup', 'dialog');
  return band;
}

test('Ink currents keeps strength gestures inside the dialog and restores focus on reflow', async ({
  page,
}) => {
  const group = await open(page);
  await group.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Garden flowers' });
  const choices = dialog.locator('[data-aroma]');
  await expect(choices).toHaveCount(4);
  const sizes = await choices.evaluateAll((buttons) =>
    buttons.map((button) => button.getBoundingClientRect().height),
  );
  expect(Math.min(...sizes)).toBeGreaterThanOrEqual(44);
  const rose = dialog.locator('[data-aroma=rose]');
  await rose.tap();
  await expect(rose).toHaveAttribute('aria-pressed', 'true');
  await rose.press('5');
  await expect(rose.locator('[data-intensity]')).toHaveText('5');
  const slider = dialog.getByRole('slider');
  await rose.hover();
  await page.mouse.down();
  await expect(slider).toBeVisible();
  await page.mouse.up();
  await expect(slider).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(slider).toHaveCount(0);
  await expect(rose).toBeFocused();
  await expect(rose).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(group).toBeFocused();
  await group.press('Space');
  await rose.focus();
  await page.setViewportSize({ width: 653, height: 844 });
  await expect(dialog).toHaveCount(0);
  const note = page.locator('[data-ring=outer][data-id=rose]');
  await expect(note).toBeFocused();
  await expect(note).toHaveAttribute('aria-pressed', 'true');
  await page.setViewportSize({ width: 652, height: 844 });
  await expect(group).toBeFocused();
  await expect(page.locator('[data-ring=outer]')).toHaveCount(0);
});

test('Ink currents routes a tap to its curved label and cancels a dragged press', async ({
  page,
}) => {
  const group = await open(page);
  const point = await group.locator('text').evaluate((el) => {
    const rect = el.getExtentOfChar(4);
    const p = new DOMPoint(rect.x + rect.width / 2, rect.y + rect.height / 2).matrixTransform(
      el.getScreenCTM(),
    );
    return { x: p.x, y: p.y };
  });
  await page.touchscreen.tap(point.x, point.y);
  const rose = page.getByRole('button', { name: 'Rose' });
  await expect(rose).toHaveAttribute('aria-pressed', 'false');
  await rose.hover();
  await page.mouse.down();
  await page.mouse.move(1, 1, { steps: 4 });
  await page.mouse.up();
  await expect(page.getByRole('slider')).toHaveCount(0);
  await expect(rose).toHaveAttribute('aria-pressed', 'false');
  await rose.hover();
  await page.mouse.down();
  await expect(page.getByRole('slider')).toBeVisible();
  await rose.dispatchEvent('pointercancel');
  await page.mouse.up();
  await expect(page.getByRole('slider')).toHaveCount(0);
  await expect(rose).toHaveAttribute('aria-pressed', 'false');
});

for (const story of ['current-ink', 'public-ink']) {
  test(
    'Ink currents review follows All and the recorded infusion in ' + story,
    async ({ page }) => {
      await page.goto('http://catalog.local/iframe.html?viewMode=story&id=pages-review--' + story);
      const group = page.locator('[data-ink-bands=compact] [data-category=group-2-0]');
      const dialog = page.getByRole('dialog');
      const jasmine = dialog.locator('[data-aroma=jasmine]');
      await group.press('Enter');
      await expect(jasmine).toHaveAttribute('data-picked', 'true');
      await expect(jasmine.locator('small')).toHaveCount(0);
      await expect(dialog.getByRole('button')).toHaveCount(1);
      await page.keyboard.press('Escape');
      await page.getByRole('button', { name: /^Infusion 1\b/ }).click();
      await group.press('Enter');
      await expect(jasmine).toContainText('Intensity 3 of 5');
      await expect(dialog.locator('[data-strength-id]')).toHaveCount(0);
    },
  );
}
