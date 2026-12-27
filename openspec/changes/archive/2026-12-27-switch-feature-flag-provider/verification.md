# Verification

The owner approved proposal, application, sync and archive in the conversation.
Scope covers the provider, session decisions, constants and developer workflow.
The user owns LaunchDarkly registration. Live hosted credentials, billing,
staging and production rollout remain unverified.

## Backend review

| Decision | Caller and evidence |
| --- | --- |
| Responsibility | Session discovery chooses an existing identity or the common guest key. The server subject test rejects client input. The provider factory owns SDK configuration. |
| Configuration | Both the command and API use the same factory. The deployment tests restrict the optional secret to the API. The debug file test overrides a configured key without opening a network connection. |
| Substitution | The existing boolean call returns false on unavailable, unknown or invalid values. File and in-memory sources exercise both values. The probe reports failures separately from disabled decisions and closes its own provider. |
| Narrow interfaces | The browser receives reviewed booleans. Gateway expectations check the exact object for both media, including guest and member requests. No credentials, private flags or targeting data enter the object. |
| Application boundaries | The view delegates to a provider-independent service. It adds no queries, storage, transaction or retry. Existing authorization, owner isolation, callback, CSRF, consent, entitlement and private caching rules stay in force. |
| Shared policy | BROWSER_FLAGS drives the serializer and view. OpenAPI generation publishes constants, types and validators together. Missing, stale, mixed and interrupted writes are covered. |
| Simplicity | One lazy client per worker uses a short initialization lock, with remote readiness handled in the background. A single stream delivered both transitions in a local test. Removing the optional key and recreating the API restores off. |

Both `python3 testing/backend/verify.py` and its `--strict` form passed.
Each covered 111 harness tests, 277 application tests, 33 tests without the
historical adapters and 181 historical HTTP requests. All tests ran with no
skips. The historical v1 comparisons require the harness adapters. Running
the mixed-version module directly against the current v2-only routes gave
expected v1 404s. The eight flag and session tests passed independently.
The 13 deployment tests passed. No models, migrations or legacy exceptions
changed. The two offline command probes returned enabled and disabled.
A loopback HTTP streaming fixture using a synthetic key and the installed SDK
served two rule sets on one GET. The worker returned false before the initial
response, then true and false. This did not contact LaunchDarkly.

## Frontend review

Accounts owns session state and the public hook. Readability comes from the
named constants. Predictability comes from accepting only true in a current
session. Cohesion keeps invalidation and refresh in the account provider.
Coupling is limited to the account entry point and generated contract. The
TypeScript review confirmed the generated literal values preserve the existing
session key union. No new browser SDK, requests, storage, visual states or
design tokens were needed.

`npm run verify:frontend` passed including architecture, formatting, lint,
type checking, 372 unit tests, 360 Storybook checks, 19 visual boards and the
production build. Existing examples included Pages/History Loading, Failure
and Guest, plus Pages/Live tasting Guest Sign In and Guest Sign In Session
Failure. No baselines changed. The focused jsdom run covered 94 tests in
account, history and shared HTTP. All 42 journeys passed with
`npm run browser -- browser/account browser/history/share.spec.js` through a
disposable gateway with mock OAuth.

## Session evidence

The development gateway supplied the schema for `npm run api:generate` and
`npm run api:check`. The implementation pass included `npm run api:test`
with 119 response cases and 22 strict transport tests, and `npm run api:verify`
with TEA_TEST_FLAGS off and on. Each strict pass exercised 221 cases and
210 retired routes. Each checked GET /api/v2/session/ with seven JSON and six
negotiated 200 responses, 406 and 503 problems, HEAD and OPTIONS 200, PUT 405
and DELETE 204, 400, 403 and 406. The offline source enabled only the public
probe. Default settings kept it off.

| Stage | Probe | UTC | Source SHA-256 |
| --- | --- | --- | --- |
| Implementation | off | 2026-12-27T19:32:08.892Z | a930959df48e443d66b1a6b85b08bda6e44d1780f18d36b417dc93fe64300b76 |
| Implementation | on | 2026-12-27T19:32:31.443Z | a930959df48e443d66b1a6b85b08bda6e44d1780f18d36b417dc93fe64300b76 |
| Completion | off | 2026-12-27T19:36:14.257Z | 72ee279cd3b9530893b895b262f7093d0b2e3562497a36881e712acbc49c9869 |
| Completion | on | 2026-12-27T19:36:34.746Z | 72ee279cd3b9530893b895b262f7093d0b2e3562497a36881e712acbc49c9869 |

The completion pass repeated the freshness, offline and strict gateway checks
for both settings. The response inventories matched the implementation pass.

Base revision `095997218b164eb46bbec58d46c8ea43408a3880` with working tree
changes. Generated input SHA-256
`628df6079befcc97f9425d943565662f99238d45596e2e67060b46e0157d5930`.
Machine reports are local verification outputs under `frontend/test-results/`.
