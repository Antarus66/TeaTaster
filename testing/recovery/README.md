# Rehearse a browser rollback with a pending save

Use an isolated local Compose project. This test creates one real tasting via the
browser and replaces the web container twice. Keep other checks off this stack
until the rehearsal finishes. The database, API and gateway stay running.
The gateway reloads its nginx configuration after each web replacement.

From the repository root with Node 24, Docker Compose and Chromium available,
install the frontend dependencies and start a fresh test stack. Skip setup
when reusing an existing disposable v2 stack from the same checkout.

~~~sh
(cd frontend && npm ci && npx playwright install chromium)
project="tea-recovery-$$"
PORT=0 TEA_API_VERSION=v2 docker compose --env-file /dev/null \
  -p "$project" -f compose.yaml -f compose.test.yaml up -d --build --wait gateway
node testing/recovery/rollback.mjs "$project"
~~~

The script uses the Playwright installation in `frontend/` and the browser suite's
mock provider login. It checks the local Compose files and the loopback port,
then keeps the same origin, session and local storage through both reloads.
Only explicit clicks may send saves. The first v2 success and the v1 retry
are dropped after the server commits. The final v2 retry must return the same
receipt for byte-identical input and clear the pending draft. A separate copy of
the stale tab receives a different member's session and must preserve the draft
without submitting it. Browser state and request payloads stay in memory.

A failed rehearsal exits nonzero and attempts to return the web service to v2.
If interrupted, restore v2 and reload nginx before continuing other checks.
For a project created just for this rehearsal, remove its disposable data when done.

~~~sh
PORT=0 docker compose --env-file /dev/null -p "$project" \
  -f compose.yaml -f compose.test.yaml down -v --remove-orphans
~~~
