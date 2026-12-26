import { existsSync } from 'node:fs';
import { resolve, sep } from 'node:path';

const root = resolve('storybook-static');

export async function serveCatalog({ page }) {
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    const path = resolve(root, '.' + decodeURIComponent(url.pathname));

    return url.origin === 'http://catalog.local' && path.startsWith(root + sep) && existsSync(path)
      ? route.fulfill({ path })
      : route.abort();
  });
}
