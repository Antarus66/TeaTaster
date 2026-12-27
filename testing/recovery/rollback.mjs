import { strict as assert } from 'node:assert';
import { begin, guardOwner, launch, track, unsavedWork, reviewPurge } from './browser.mjs';
import { connect } from './stack.mjs';
import { withdraw, replaceEntry, checkReplay } from './lifecycle.mjs';

let step;

async function rehearse() {
  step = 'verify existing v2 disposable stack';
  const stack = await connect(process.argv[2]);
  const browser = await launch();
  let restore = false;

  try {
    const context = await browser.newContext({ baseURL: stack.origin });
    const page = await context.newPage();
    const audit = await track(page, stack.origin, 'v2');
    step = 'create tasting and lose v2 success';
    const owner = await begin(page, 'v2');
    const receipt = await audit.submit(1);
    const draft = await audit.pending(owner, 1);
    console.log('v2 POST 201 lost, pending body locked');

    step = 'preserve an independent editable draft';
    const work = await unsavedWork(browser, stack.origin);
    step = 'withdraw link, trash and interrupt owner confirmation';
    const saved = await withdraw(page, owner, receipt.id);
    await reviewPurge(page, saved.original, true);
    console.log('v2 withdrawn link denied, interrupted purge stopped and bin refreshed');

    async function switchTo(version, count) {
      step = 'recreate web and reload ' + version;
      restore = true;
      // Unload the old document before replacing the development web
      // process. This avoids an automatic reload by its HMR connection.
      const current = page.url();
      await page.goto('about:blank');
      await work.page.goto('about:blank');
      work.select(version);
      audit.select(version);
      await stack.select(version);
      restore = version !== 'v2';
      await page.goto(current);
      await work.page.goto('/new-degustation');
      await work.verify(version);
      assert.equal(await page.locator('html').getAttribute('data-tea-api'), version);
      assert.deepEqual(await audit.pending(owner, count), draft);
      console.log(version + ' reload, same owner, pending and editable drafts, no write');
    }

    await switchTo('v1', 1);
    step = 'explicit v1 retry';
    await audit.submit(2);
    assert.deepEqual(await audit.pending(owner, 2), draft);
    console.log('v1 POST 200 lost, identical request and receipt');

    step = 'restore, re-trash and reject prior confirmation';
    const fresh = await replaceEntry(page, owner, saved);
    console.log('v1 withdrawn link still denied after restore, missing proof 400, stale proof 409');

    await switchTo('v2', 2);
    step = 'deny stale owner retry';
    await guardOwner(browser, stack.origin, page, 'v2', draft);
    console.log('v2 changed owner, no write, original pending draft preserved');
    step = 'require fresh confirmation of the replaced entry';
    await reviewPurge(page, fresh, false);
    console.log('v2 fresh confirmation deleted only the reviewed entry');
    step = 'explicit v2 retry after purge';
    await audit.submit(3, true);
    step = 'check purged receipt, blocked edits and duplicate prevention';
    await checkReplay(page, owner, saved, draft.pending);
    audit.verify(3);
    step = 'explicitly save the independent editable draft';
    await work.save();
    console.log(
      'v2 changed submission denied, no duplicate tea or resurrected link, editable draft saved once',
    );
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
