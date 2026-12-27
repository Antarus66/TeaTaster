# Rehearse recovery on the protected dual release

See the [recovery guide](RELEASE.md) for release identities, rollback triggers,
authentication and the limits of this local rehearsal.

Use an isolated local Compose project with an empty mock member bin.
This test creates two real tastings, purges one and replaces the web container
twice. The confirmation guard stops if any unrelated record would be deleted.
Run before other checks use the mock member. The database, API and gateway stay running.
The gateway reloads its nginx configuration after each web replacement.

From the repository root with Node 24, Docker Compose and Chromium available,
install the frontend dependencies and start a fresh test stack. Skip setup
when reusing an existing disposable v2 stack from the same checkout.

~~~sh
(cd frontend && npm ci && npx playwright install chromium)
project="tea-recovery-$$"
PORT=0 TEA_API_VERSION=v2 docker compose --env-file /dev/null \
  -p "$project" -f compose.yaml -f compose.test.yaml up -d --build --wait gateway
node --test testing/recovery/protection.test.mjs
node testing/recovery/rollback.mjs "$project"
~~~

The script uses the Playwright installation in `frontend/` and the browser suite's
mock provider login. It checks the local Compose files and the loopback port,
then keeps the same origin, session and local storage through both reloads.
Browser state and payloads stay in memory. The browser uses negotiated v2
and protected v1. Independent setup and checks use direct same-origin HTTP,
current CSRF and conditional writes.

1. Save through the v2 browser. Drop the 201 after commit. Keep a second
   unsaved, editable draft in a separate context. Enable a link, consent to
   notes, withdraw it and verify an anonymous reader loses access. Trash the
   tasting. Interrupt an explicitly confirmed purge before delivery. Require
   an error, a fresh bin read and no automatic retry.
2. Reload both contexts with v1. Compare complete owner-bound drafts and
   revisions. Drop the explicit retry's 200 after checking identical bytes and
   receipt. Restore and trash again. Verify the link stays withdrawn, consent
   stays off, the entry version changes and missing or stale proofs fail.
3. Reload both contexts with v2. Give a copy of the pending tab another real
   mock provider session. Require zero writes and intact original work.
   Confirm the replacement entry through the UI. Explicit retry after purge
   must return the original receipt and clear only the matching draft. Reject
   changed submission data, verify no duplicate tea or revived public or
   private record, then explicitly save the editable draft once.

A failed rehearsal exits nonzero and attempts to return the web service to v2.
If interrupted, restore v2 and reload nginx before continuing other checks.
For a project created just for this rehearsal, remove its disposable data when done.

~~~sh
PORT=0 docker compose --env-file /dev/null -p "$project" \
  -f compose.yaml -f compose.test.yaml down -v --remove-orphans
~~~
