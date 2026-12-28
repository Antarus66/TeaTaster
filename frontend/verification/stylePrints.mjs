// Capture the permanent Spring Mist story in an empty, local browser context.
// No API, cookies, user record or active draft can enter the printed sample.
import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const base = 'http://127.0.0.1:' + Number(process.env.STORYBOOK_PORT || 6024);
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 896, height: 972 },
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
    for (const [view, keys] of Object.entries({
      wheel: ['classic', 'lotus', 'ink', 'mountain'],
      profile: ['ink', 'ripple', 'mountain'],
      tower: ['brush', 'ripple', 'folds'],
    })) {
      for (const key of keys) {
        const version = view === 'wheel' && key === 'mountain' ? 2 : 1;
        const path = `public/styles/spring-mist-v${version}/${language}/${view}`;
        await mkdir(path, { recursive: true });
        const story = {
          classic: 'transition',
          lotus: 'lotus-folio',
          ink: 'ink-currents',
          mountain: 'mountain-fan',
          brush: 'brush-wakes',
          ripple: 'ripple-pools',
          folds: 'paper-folds',
        }[key];
        const args = 'view:' + view + ';names:false;fixture:spring';
        await page.goto(
          base +
            '/iframe.html?viewMode=story&id=organisms-profile-scene--' +
            story +
            '&globals=locale:' +
            language +
            '&args=' +
            args,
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
        const groups = await model
          .locator('[data-category]')
          .evaluateAll((nodes) => nodes.map((node) => node.dataset.category));

        if (
          new Set(ids).size !== 142 ||
          new Set(groups.filter((id) => !['taste', 'character'].includes(id))).size !== 26
        ) {
          throw Error('Unexpected wheel hierarchy');
        }

        if (
          (await model.getAttribute('data-artwork')) !==
          (key === 'ripple' || key === 'brush' ? 'ink' : key === 'folds' ? 'mountain' : key)
        ) {
          throw Error('Wrong illustration: ' + key);
        }

        if (view !== 'wheel' && (await stage.getAttribute('data-points')) !== '42') {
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
