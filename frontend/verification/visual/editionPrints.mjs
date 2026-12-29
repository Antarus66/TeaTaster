// Capture the permanent Spring Mist story in an empty, local browser context.
// No API, cookies, user record or active draft can enter the printed sample.
import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const base = 'http://127.0.0.1:' + Number(process.env.STORYBOOK_PORT || 6024);
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1100 },
    reducedMotion: 'reduce',
  });
  page.setDefaultTimeout(15000);
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    return url.origin === base && !url.pathname.startsWith('/api/')
      ? route.continue()
      : route.abort();
  });

  for (const language of ['en', 'ua', 'cs']) {
    for (const view of ['wheel', 'profile', 'tower']) {
      const designs = {
        ...(view === 'wheel'
          ? {
              lotus: 'lotus',
              shino: 'shino',
              citrus: 'citrus',
              minimalist: 'glaze',
              'cloudy-mountains': 'cloudy',
            }
          : {}),
        brush: 'ink',
        ripple: 'ripple',
        folds: 'fan',
      };

      for (const [key, story] of Object.entries(designs)) {
        if (process.env.PRINT_STYLES && !process.env.PRINT_STYLES.split(',').includes(key)) {
          continue;
        }

        const path = `public/styles/spring-mist-v3/${language}/${view}`;
        await mkdir(path, { recursive: true });
        const suffix = view === 'wheel' ? '' : '-' + view;
        await page.goto(
          `${base}/iframe.html?viewMode=story&id=pages-review--current-${story}${suffix}&globals=locale:${language}`,
        );
        const stage = page.locator(
          view === 'wheel'
            ? 'svg[data-aroma-wheel]'
            : '[data-ready="' + (view === 'tower' ? '3d' : '2d') + '"]',
        );
        await stage.waitFor();
        await page.waitForFunction(
          (lang) => document.documentElement.lang === lang,
          language === 'ua' ? 'uk' : language,
        );
        await page.evaluate(async () => {
          await document.fonts.ready;
        });
        const model = page.locator('svg[data-aroma-wheel]');

        const ids = await model
          .locator('[data-ring]')
          .evaluateAll((nodes) => nodes.map((node) => node.dataset.id));

        if (new Set(ids).size !== 128) {
          throw Error('Unexpected wheel hierarchy ' + new Set(ids).size);
        }

        if (
          (await model.getAttribute('data-artwork')) !==
          (key === 'folds' ? 'mountain' : key === 'brush' ? 'ink' : key)
        ) {
          throw Error('Wrong illustration: ' + key);
        }

        if (view !== 'wheel' && (await stage.getAttribute('data-points')) !== '39') {
          throw Error('Missing sample observations');
        }

        const data = await stage.screenshot({ animations: 'disabled' });
        await sharp(data)
          .webp({ quality: 91 })
          .toFile(path + '/' + key + '.webp');
        console.log(language, view, key);
      }
    }
  }
} finally {
  await browser.close();
}
