# Local CSP verification

## Before the change

A clean disposable HTTPS rebuild reproduced **69 report-only style-src-elem events** on the original Chromium journey. Counts are events, including repeated style processing. They are never a pass threshold. The listener ran before parsing. The phase split uses document readiness and explicit action boundaries.

| Page | Loading | Interactive | Complete | Overlay or action |
| --- | ---: | ---: | ---: | ---: |
| Guest | 11 | 22 | 0 | 1 sign-in |
| Owner detail | 11 | 22 | 1 | 0 Privacy |
| Public share | 0 | 0 | 1 | 0 3D |

The original run had zero style-src-attr events. A separate fresh home repeated 11 + 22. Client navigation to collection added zero. The unknown-page 404 added 12 + 22 + 1 element events and five loading attribute events. A direct request for the numeric 500 path also returned 404 and was excluded. The build snapshot had 12 elements and five attributes each in 404 and 500 HTML, 11 Emotion elements and zero attributes on each private or guest route and zero on the public shell.

The initial warm loopback median was 4.40 ms for ten sequential home GETs over separate verified TLS connections after two warmups. HTML had an ETag and no explicit cache directive.

## Frontend verification

The production and development image builds used npm ci. Node 24 `npm run build` succeeded. The Pages Router intentionally warned that custom App initial props disable automatic static optimization. The manifest contains request-time JavaScript entries for all six app routes and the shared error renderer. That renderer keeps the interactive header, so its Emotion styles use the document nonce too. The status panel uses external CSS and existing tokens. No static error HTML, token edits or library exceptions remain.

`npm run verify:design` passed lint, type checking, token checks, 146 unit tests, 275 Storybook checks and 19 board comparisons. No board reference was replaced. The isolated development stack passed all 100 Playwright journeys with mock OAuth.

The running `npm run storybook` catalog passed 24 additional checks at 1440 × 900 and 390 × 844 in English and Ukrainian. Checked the history cards, review and live wheels, Privacy overlay, both status layouts, horizontal fit and page errors. Both error messages retain the existing English framework copy and centered status layout. The divider uses the shared control-line color.

| Area | Permanent story ID |
| --- | --- |
| History | `pages-history--desktop` |
| Review | `pages-review--saved-workspace` |
| Privacy | `pages-privacy--active` |
| Live tasting | `pages-live-tasting--spring-wheel` |
| Errors | `pages-errors--not-found`, `pages-errors--server-error` |

## Production-shaped loopback results

`python3 -B testing/deployment/privacy.py` passed with a fresh build. The initial candidate omitted CSP_MODE. The same browser stayed open as the disposable gateway was recreated with enforcement and then restored to report-only. An existing tab successfully loaded route CSS and navigated after each switch.

| Resource policy | Unexpected events | Page errors | Unique HTML values checked | Warm home median |
| --- | ---: | ---: | ---: | ---: |
| Report-only default | 0 | 0 | 30 | 3.62 ms |
| Enforce | 0 | 0 | 30 | 3.36 ms |
| Report-only rollback | 0 | 0 | 30 | 3.11 ms |

Each phase used the same timing method as the 4.40 ms baseline. These measurements include fresh local TLS connections. Scheduling and cache warmth can dominate this sample. Verify server capacity separately before release. Each set of 30 included two loads of each of six routes in a concurrent pool, six conditional requests and twelve more home loads. Every HTML response was private, no-store without ETag or Last-Modified. No conditional request returned 304. Hashed stylesheets retained immutable caching.

- The [controlled browser examples](../../../../testing/deployment/csp.cjs) produced exactly two style-src-elem events and one style-src-attr event per phase, separate from the application counts. Matching styles applied throughout. The three unauthorized styles applied only during report-only delivery. Missing observations, a lost event and an unexpected directive failed the observer self-test.
- The [header matrix](../../../../testing/deployment/policy_edge.py) verified the same restrictions in both modes, independent framing, MIME and referrer protections, redirect and share handling, private header stripping, invalid and repeated upstream values, client overrides, immutable assets and rejection of an unknown mode. It exercised an unknown-page 404, the installed Next error renderer at status 500 on a temporary upstream and a gateway-generated 502. No diagnostic route ships in the application.
- Chromium exercised bilingual phone and desktop guest and member flows, provider buttons in the header and tasting details, real draft storage and recovery, history, trash, collection, back navigation, dialogs, keyboard focus, Privacy, public and unavailable results, web fonts, wheel, 2D and 3D canvas. Public results made no private API calls or draft accesses. No hidden notes were rendered.
- The three provider returns were simulated. Django used stubbed exchanges and the browser returned a disposable authenticated session. Allowed avatar requests received a local image. During harness development a Playwright request error printed a disposable session cookie. That session was invalidated and the throwaway stack removed. The final harness keeps authenticated requests in Chromium and bounds failure diagnostics. No real credentials or raw browser reports were used.

## Deployment and release gates

Eight deployment unit tests passed. `python3 -B testing/deployment/rehearse.py` passed fresh startup, permissions, migrations, interrupted import, restore, rollback, rotation, simulated provider checks, HTTPS, forwarding, staff policy, original rate limits and local event checks. The browser matrix used larger disposable budgets to avoid throttling. Synthetic release records confirmed missing or stale controls, changed policy versions and mode changes block approval.

The [runbook](../../../../deployment/README.md#browser-response-policy) keeps report-only as the default. Live enforcement and public rollout remain blocked. No staging access, real provider checks or operator approval occurred. Tasks 5.3 and 5.4 remain pending in [harden-production-deployment](../2027-01-01-harden-production-deployment/tasks.md).
