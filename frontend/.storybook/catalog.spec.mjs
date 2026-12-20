import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';

const root = resolve('storybook-static');
const entries = Object.values(JSON.parse(readFileSync(resolve(root, 'index.json'))).entries)
  .filter(e => e.type === 'story');

for (const story of entries) {
  test(story.title + ' / ' + story.name, async ({ page }) => {
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      const path = resolve(root, '.' + decodeURIComponent(url.pathname));
      return url.origin === 'http://catalog.local' && path.startsWith(root + sep)
        ? route.fulfill({ path }) : route.abort();
    });
    await page.goto('http://catalog.local/iframe.html?viewMode=story&id=' + story.id);
    await expect(page.locator('#storybook-root')).toBeVisible();
  });
}
