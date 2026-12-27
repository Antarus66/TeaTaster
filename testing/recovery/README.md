# Rehearse a rollback from the v2 application

Use a clean checkout with Node 24, Docker Compose, Playwright Chromium
and the [protected dual release](../transition/protected-release.md) in Git
history. See the [recovery guide](RELEASE.md) for rollback triggers and
the boundary between local testing and release approval.

~~~sh
(cd frontend && npm ci && npx playwright install chromium)
node --test testing/recovery/protection.test.mjs
node testing/recovery/rollback.mjs
~~~

The script creates a random project on loopback with an empty database.
It builds both releases from tracked files. It replaces the API and
standalone web containers and reloads the matching gateway rules twice.
The gateway address, database and browser storage stay in place. The
script checks their identities across the switch. It removes its own
project, volumes and temporary copies on exit. Never use a real database.

Only provider exchange is simulated. The script uses the browser suite's
login helper, real cookie sessions and same-origin HTTP. Payloads and browser
state stay in memory. The confirmation guard stops if any unrelated record
would be deleted.

1. Save through the v2 browser on B. Drop the 201 after commit. Keep a second
   unsaved, editable draft in a separate context. Enable a link, consent to
   notes, withdraw it and verify an anonymous reader loses access. Trash the
   tasting. Interrupt an explicitly confirmed purge before delivery. Require
   an error, a fresh bin read and no automatic retry.
2. Restore A with its v1 selector for the compatibility check. Reload both
   contexts. Compare complete owner-bound drafts and revisions. Drop the
   explicit retry's 200 after checking identical bytes and receipt. Restore
   and trash again. Verify the link stays withdrawn, consent stays off, the
   entry version changes and missing or stale proofs fail.
3. Keep two real A documents open through the switch back to B. Hold one
   explicit retry after its session check and release the POST after the
   switch. Start the other retry after the switch. Require a local JSON
   404 in each case. Neither tab can follow a redirect or resend the write
   to v2. After reload, require the same pending bytes and only v2 reads.
4. Give another copy of the pending tab a different provider session.
   Require zero writes and intact original work. Confirm the replacement
   entry through the UI. Explicit retry after purge must return the original
   receipt and clear only the matching draft. Reject changed submission data,
   verify no duplicate tea or revived public or private record, then
   explicitly save the editable draft once.

A failure exits nonzero and reports the phase without private details.
For the earlier browser-only rehearsal, use the script and guide at the
protected revision. Its command accepts an existing disposable project.
