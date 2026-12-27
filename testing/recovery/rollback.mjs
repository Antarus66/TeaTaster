import { strict as assert } from 'node:assert';
import { begin, guardOwner, launch, track } from './browser.mjs';
import { connect } from './stack.mjs';

let step;

async function rehearse() {
  step = 'verify existing v2 disposable stack';
  const stack = await connect(process.argv[2]);
  const browser = await launch();
  let restore = false;

  try {
    const page = await browser.newPage({ baseURL: stack.origin });
    const audit = await track(page, stack.origin, 'v2');
    step = 'create tasting and lose v2 success';
    const owner = await begin(page, 'v2');
    await audit.submit(1);
    const draft = await audit.pending(owner, 1);
    console.log('v2 POST 201 lost, pending body locked');

    async function switchTo(version, count) {
      step = 'recreate web and reload ' + version;
      restore = true;
      // Unload the old document before replacing the development web
      // process. This avoids an automatic reload by its HMR connection.
      const current = page.url();
      await page.goto('about:blank');
      audit.select(version);
      await stack.select(version);
      restore = version !== 'v2';
      await page.goto(current);
      assert.equal(await page.locator('html').getAttribute('data-tea-api'), version);
      assert.deepEqual(await audit.pending(owner, count), draft);
      console.log(version + ' reload, same owner and draft, no write');
    }

    await switchTo('v1', 1);
    step = 'explicit v1 retry';
    await audit.submit(2);
    assert.deepEqual(await audit.pending(owner, 2), draft);
    console.log('v1 POST 200 lost, identical request and receipt');

    await switchTo('v2', 2);
    step = 'deny stale owner retry';
    await guardOwner(browser, stack.origin, page, 'v2', draft);
    console.log('v2 changed owner, no write, original pending draft preserved');
    step = 'explicit v2 retry';
    await audit.submit(3, true);
    console.log('v2 POST 200 delivered, identical request and receipt, pending draft cleared');
  } finally {
    try {
      await browser.close();
    } finally {
      if (restore) await stack.select('v2');
    }
  }
}

try {
  await rehearse();
} catch {
  // Browser failures can contain cookies, form values or a complete pending draft.
  console.error('Recovery rehearsal failed during ' + step + '. Verify the v2 web and gateway.');
  process.exitCode = 1;
}
