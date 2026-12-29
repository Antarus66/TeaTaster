import { existsSync } from 'node:fs';
import { resolve, sep } from 'node:path';

const root = resolve('storybook-static');

export async function serveCatalog({ page }) {
  await mountCatalog(page, '/');
}

export async function mountCatalog(scope, base) {
  await scope.route('**/*', (route) => {
    const url = new URL(route.request().url());

    if (!url.pathname.startsWith(base)) return route.abort();

    const path = resolve(root, decodeURIComponent(url.pathname.slice(base.length)) || 'index.html');

    return url.origin === 'http://catalog.local' && path.startsWith(root + sep) && existsSync(path)
      ? route.fulfill({ path })
      : route.abort();
  });
}
