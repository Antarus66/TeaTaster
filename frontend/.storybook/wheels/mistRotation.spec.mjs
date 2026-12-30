import { test, expect } from '@playwright/test';
import { serveCatalog } from '#storybook/static.mjs';

test.beforeEach(serveCatalog);

for (const key of ['a', 'b', 'c']) {
  test('mist rotation keeps full detail through release · ' + key, async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 800 });
    await page.goto(
      'http://catalog.local/iframe.html?viewMode=story&id=tea-views-mist-rotation--' + key,
    );
    const stage = page.locator('[data-finish]');
    const overlay = stage.locator('canvas[role=img]');
    const surface = stage.locator('canvas[aria-hidden]');
    await expect(overlay).toHaveAttribute('data-points', '39');
    await page.evaluate(() => document.fonts.ready);
    const start = await stage.getAttribute('data-angle');
    const size = () => surface.evaluate((el) => [el.width, el.height]);
    const initial = await size();
    expect(initial[0]).toBeGreaterThanOrEqual(990);
    const still = await surface.screenshot();
    await page.mouse.move(400, 350);
    await page.mouse.down();
    await page.mouse.move(488, 376);
    await expect(stage).not.toHaveAttribute('data-angle', start);
    expect(await size()).toEqual(initial);
    const held = await surface.screenshot();
    await page.mouse.up();
    expect(await size()).toEqual(initial);
    expect(held.equals(still)).toBe(false);
    expect(held.equals(await surface.screenshot())).toBe(true);
    await overlay.press('Home');
    await expect(stage).toHaveAttribute('data-angle', start);
    await stage.locator('[data-level="3"]').click();
    await expect(overlay).toHaveAttribute('data-points', '8');

    for (const [view, tilt] of [
      ['Side', 0],
      ['Below', -Math.PI / 2],
      ['Top', Math.PI / 2],
    ]) {
      await page.getByRole('button', { name: view, exact: true }).click();
      await expect(stage).toHaveAttribute('data-tilt', String(tilt));
    }
  });
}
