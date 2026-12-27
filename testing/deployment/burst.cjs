// One burst per independently verified database observation, never from PR CI.
const { chromium } = require('../../frontend/node_modules/playwright');
const { readFileSync } = require('node:fs');
const { performance } = require('node:perf_hooks');

async function choose(page, label, touch) {
  const selector = page.locator('svg[data-aroma-wheel]').getByLabel(label, { exact: true });
  await selector.waitFor({ state: 'visible' });
  await selector.scrollIntoViewIfNeeded();
  const point = await selector.evaluate((target) => {
    const rect = target.getBoundingClientRect();
    for (let radius = 0; radius <= 0.48; radius += 0.04) {
      for (let a = 0; a < 6.29; a += 0.25) {
        const x = rect.left + rect.width * (0.5 + radius * Math.cos(a));
        const y = rect.top + rect.height * (0.5 + radius * Math.sin(a));
        if (target.contains(document.elementFromPoint(x, y))) return {x, y};
      }
    }
    throw Error('segment not reachable');
  });
  await (touch ? page.touchscreen.tap(point.x, point.y) : page.mouse.click(point.x, point.y));
}

async function visit(page, origin, touch) {
  const errors = [];
  page.on('pageerror', () => errors.push('script'));
  page.on('response', r => { if (r.status() >= 400) errors.push('http'); });
  const start = performance.now();
  page.setDefaultTimeout(15000);
  try {
    const response = await page.goto(origin + '/new-degustation', { waitUntil: 'commit' });
    if (!response.ok() || new URL(response.url()).origin !== origin) throw Error();
    const first = performance.now() - start;
    await page.locator('svg[data-aroma-wheel]').waitFor({ state: 'visible' });
    const visible = performance.now() - start;
    await choose(page, 'Berries', touch);
    await choose(page, 'Raspberry', touch);
    await page.getByLabel('Remove Raspberry').waitFor({ state: 'visible' });
    return {response:first, visible, selection:performance.now()-start, selected:true, errors};
  } catch {
    return { selected:false, errors:[...errors, 'interaction'] };
  }
}

async function burst() {
  const { candidate, origin, region, run, state, device, storageState } = JSON.parse(readFileSync(0));
  if (!/^https:\/\//.test(origin) || new URL(origin).origin !== origin ||
      !['desktop', 'phone'].includes(device) || !['awake', 'suspended'].includes(state) ||
      !/^[a-f0-9]{64}$/.test(candidate) || !/^[a-f0-9]{32}$/.test(run) ||
      !/^[A-Za-z0-9-]{2,40}$/.test(region)) throw Error();
  const touch = device === 'phone';
  const viewport = touch ? {width:390,height:844} : {width:1440,height:900};
  const browser = await chromium.launch();
  try {
    const pages = await Promise.all(Array.from({length:5}, async () => {
      const session = await browser.newContext({viewport, locale:'en-GB', isMobile:touch, hasTouch:touch, storageState});
      return session.newPage();
    }));
    const visits = await Promise.all(pages.map(page => visit(page, origin, touch)));
    console.log(JSON.stringify({candidate, run, device, state, region, browser:browser.version(),
      viewport, network:'native', cpu:'native', visits}));
    if (visits.some(v => !v.selected || v.errors.length)) process.exitCode = 1;
  } finally { await browser.close(); }
}

module.exports = { visit };
if (require.main === module) {
  burst().catch(() => { console.error('Burst failed. Keep access closed.'); process.exitCode = 1; });
}
