# Tasks

## 1. Baseline and contract

Start in testing/deployment and document the shared header and browser test contracts before groups 2 and 3.

- [x] 1.1 Rebuild the disposable production candidate and reproduce the report-only baseline. Record bounded counts by directive, route class and phase, including initial HTML, hydration, overlays, navigation and error responses. Reconcile any difference from the previous 69 events without using that number as a pass threshold.
- [x] 1.2 Add isolated browser controls for matching, absent and foreign style nonces and literal attributes. Verify expected computed styles and events in both modes. Confirm a missing listener, an unexpected directive or lost control event fails the harness. Check output for sensitive values.
- [x] 1.3 Document the private renderer header, base64 format, accepted response types, strict fallback and delivery modes. Add fixtures covering valid, absent, malformed, duplicate and client-supplied values and verify both sides can consume them without real credentials.

## 2. Trusted frontend styles

After group 1, own frontend rendering, dependencies and component tests independently of gateway edits in group 3. Complete shared styling work before feature changes.

- [x] 2.1 Configure per-request server and per-document browser Emotion caches around the existing shared theme. Declare direct dependencies and verify a clean install, isolated cache instances, nonce propagation and stable style order during hydration.
- [x] 2.2 Integrate request-time HTML rendering and trusted nonce generation in the Pages Router. Verify build output and concurrent and repeated document loads for every route, matching style markers, private non-cacheable HTML and unchanged immutable asset caching. Measure latency against the baseline.
- [x] 2.3 Preserve the active nonce during client navigation, dynamic CSS loading, portals and history restoration. Verify route data never overrides it and the anonymous share route performs no session or draft access.
- [x] 2.4 Resolve observed attribute violations in shared controls first, then affected screens. Use semantic tokens and verified property updates. Remove incompatible error-page markup and verify readable 404 and 500 responses. Add or update typed permanent stories where needed, run npm run tokens for token edits and document any remaining library blockers.

## 3. Gateway policy and rollback

After group 1, work against fixtures in deployment/gateway and testing/deployment/edge.py. Serialize shared deployment configuration and runbook edits with harden-production-deployment.

- [x] 3.1 Consume only the trusted renderer value and strip internal and spoofed headers. Verify missing, duplicate and invalid inputs cannot grant style access, alter mode or weaken forwarding, referrer, framing, MIME or cache protections.
- [x] 3.2 Render report-only and enforcing variants from one versioned resource policy, defaulting to report-only. Verify normalized equality, a single resource policy, independent frame denial, rejection of unknown modes and no new source allowances. Check ordinary, share, redirect, error and immutable asset responses.
- [x] 3.3 Update the deployment runbook and local mode-switch test. Verify reversal through the disposable gateway without changing baseline protections. Bind the mode and policy version to release evidence and test stale or missing evidence with synthetic records only.

## 4. Combined verification and release guidance

After groups 2 and 3, integrate in one checkout. Run these tasks only against local, disposable services.

- [x] 4.1 Update privacy.py and privacy.cjs to run Chromium before enforcement, during enforcement and after rollback. Remove both style exceptions. Require zero unexpected events and page errors, functioning controls, matching nonces and intact computed styles across fresh loads, simultaneous tabs, conditional requests and client transitions.
- [x] 4.2 Cover guest and member sign-in entry points, all simulated providers, avatar fixtures, history, collection, trash, draft recovery, wheel and profile views, Privacy, public links and unavailable results. Verify overlays, focus, fonts, canvas, styling and private-data isolation on phone and desktop in English and Ukrainian.
- [x] 4.3 Inspect affected permanent stories with npm run storybook, including History, Review, Privacy and Live tasting. Run npm run verify:design, npm run build and affected browser journeys from frontend. Record story IDs, results and any visual differences using the verification guide.
- [x] 4.4 Run deployment unit tests, the HTTPS privacy check and full rehearsal. Update security_best_practices_report.md and the fix plan with sanitized results, before/after counts, cache and performance evidence and remaining release gates. Validate this change strictly and confirm the default remains report-only and deployment tasks 5.3 and 5.4 remain pending.

## Workflow follow-up

- Before any future live enforcement, verify the intended host, real provider flows and avatar origins on the approved candidate. Retain the existing staging and release approval gates in harden-production-deployment.
