import { strict as assert } from 'node:assert';
import {
  staleTab,
  begin,
  guardOwner,
  launch,
  track,
  unsavedWork,
  reviewPurge,
} from './browser.mjs';
import { withStack } from './stack.mjs';
import { withdraw, replaceEntry, checkReplay } from './lifecycle.mjs';

let step;

async function rehearse(stack) {
  step = 'launch Chromium';
  const browser = await launch();

  try {
    const context = await browser.newContext({ baseURL: stack.origin });
    const page = await context.newPage();
    const audit = await track(page, stack.origin, 'v2', { registration: true });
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
      step = 'restore API, web and gateway for ' + version;
      const current = page.url();
      await page.goto('about:blank');
      await work.page.goto('about:blank');
      work.select(version);
      audit.select(version);
      await stack.select(version);
      await page.goto(current);
      await work.page.goto('/new-degustation');
      await work.verify(version);
      assert.equal(
        await page.locator('html').getAttribute('data-tea-api'),
        version === 'v1' ? version : null,
      );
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

    step = 'open a pending v1 tab';
    const recover = await staleTab(browser, stack.origin, page, draft);
    const retryInFlight = await staleTab(browser, stack.origin, page, draft, true);
    await switchTo('v2', 2);
    step = 'reject stale v1 retry and reload on v2';
    await retryInFlight();
    await recover();
    console.log(
      'Old session and in-flight POST got 404, no fallback, both pending drafts recovered on v2',
    );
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
    await browser.close();
  }
}

try {
  step = 'build isolated releases and start a fresh database';
  await withStack(rehearse);
} catch {
  // Browser failures can contain cookies, form values or a complete pending draft.
  console.error(
    'Recovery rehearsal failed during ' +
      step +
      '. Check the clean checkout, protected release, Docker and Chromium.',
  );
  process.exitCode = 1;
}
