// Exercise the interaction on an isolated local stack. Never issue candidate evidence.
const assert = require('node:assert/strict');
const { chromium } = require('../../frontend/node_modules/playwright');
const { visit } = require('./burst.cjs');

async function check(port) {
  assert.match(port, /^[1-9][0-9]{3,4}$/);
  const origin = 'http://127.0.0.1:' + port;
  const browser = await chromium.launch();
  try {
    for (const touch of [false, true]) {
      const viewport = touch ? {width:390,height:844} : {width:1440,height:900};
      const pages = await Promise.all(Array.from({length:5}, async () =>
        browser.newPage({viewport, locale:'en-GB', isMobile:touch, hasTouch:touch})));
      const results = await Promise.all(pages.map(page => visit(page, origin, touch)));
      for (const result of results) {
        assert.deepEqual(result.errors, []);
        assert.ok(result.selected);
        assert.ok(result.response <= result.visible && result.visible <= result.selection);
      }
      console.log(touch ? 'Phone' : 'Desktop', 'five local selections verified');
      await Promise.all(pages.map(page => page.close()));
    }
    const stalled = await browser.newPage();
    await stalled.route('**/new-degustation', route => route.fulfill({ contentType: 'text/html', body: '<html></html>' }));
    const failed = await visit(stalled, origin, false);
    assert.equal(failed.selected, false);
    assert.ok(failed.errors.includes('interaction'));
    console.log('Missing wheel timed out and failed closed');
  } finally {
    await browser.close();
  }
}

check(process.argv[2]).catch(error => { console.error(error); process.exitCode = 1; });
