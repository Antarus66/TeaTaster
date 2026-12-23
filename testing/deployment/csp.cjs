// Run from frontend with node ../testing/deployment/csp.cjs or via privacy.py.
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const { chromium } = require('node:module').createRequire(process.cwd() + '/package.json')('@playwright/test');
const origin = 'https://tea.example.test';

async function observe(context) {
  await context.addInitScript(() => {
    const events = [];
    document.addEventListener('securitypolicyviolation', event => {
      const known = ['style-src-elem', 'style-src-attr'].includes(event.effectiveDirective)
        && ['report', 'enforce'].includes(event.disposition);
      events.push(known ? event.effectiveDirective + '/' + event.disposition : 'unexpected');
    });
    window.policyEvents = () => events.slice();
  });
}

async function drain(page) {
  return page.evaluate(async () => {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    await new Promise(resolve => setTimeout(resolve, 50));
    return window.policyEvents?.();
  });
}

function verify(events, expected = []) {
  assert.ok(Array.isArray(events), 'Missing policy listener');
  assert.deepEqual(events.sort(), expected.sort(), 'Unexpected policy observation');
}

function controlEvents(mode) {
  const disposition = mode === 'report-only' ? 'report' : 'enforce';
  return ['style-src-elem', 'style-src-elem', 'style-src-attr'].map(d => d + '/' + disposition);
}

async function controls(browser, mode, policy, nonce) {
  assert.ok(['report-only', 'enforce'].includes(mode));
  const context = await browser.newContext();
  try {
    await observe(context);
    const page = await context.newPage();
    let errors = 0;
    page.on('pageerror', () => errors++);
    const foreign = randomBytes(16).toString('base64');
    const header = 'Content-Security-Policy' + (mode === 'report-only' ? '-Report-Only' : '');
    await page.route('**/*', route => route.fulfill({
      contentType: 'text/html', headers: { [header]: policy },
      body: `<!doctype html>
        <style nonce="${nonce}">#ok{padding-left:11px}</style>
        <style>#absent{padding-left:12px}</style>
        <style nonce="${foreign}">#foreign{padding-left:13px}</style>
        <div id="ok"></div><div id="absent"></div><div id="foreign"></div>
        <div style="padding-left:14px"></div>`,
    }));
    await page.goto(origin + '/control');
    await page.waitForFunction(() => window.policyEvents?.().length >= 3, null, { timeout: 3000 });
    verify(await drain(page), controlEvents(mode));
    const padding = await page.locator('div').evaluateAll(nodes =>
      nodes.map(node => parseInt(getComputedStyle(node).paddingLeft, 10)));
    assert.deepEqual(padding, mode === 'report-only' ? [11,12,13,14] : [11,0,0,0]);
    assert.equal(errors, 0);
  } finally {
    await context.close();
  }
}

module.exports = { observe, drain, verify, controls, chromium, origin };

if (require.main === module) (async () => {
  const browser = await chromium.launch();
  try {
    for (const mode of ['report-only', 'enforce']) {
      const expected = controlEvents(mode);
      for (const bad of [undefined, expected.slice(1), [...expected, 'unexpected']]) {
        assert.throws(() => verify(bad, expected));
      }
      const nonce = randomBytes(16).toString('base64');
      await controls(browser, mode, "style-src-elem 'self' 'nonce-" + nonce + "'; style-src-attr 'none'", nonce);
      console.log(mode, 'controls passed');
    }
  } finally {
    await browser.close();
  }
})().catch(() => {
  console.error('Policy controls failed');
  process.exitCode = 1;
});
