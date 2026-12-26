# Tea Taster pre-deployment security review

## Executive summary

**Public rollout remains blocked.** The `harden-production-deployment` change implemented the controls for high-priority findings **1–3** and passed local verification. [OpenSpec tracks 16 of 18 tasks as complete](openspec/changes/harden-production-deployment/tasks.md). Staging checks **5.3 and 5.4 remain pending**. No operator has approved a release.

Use the [production launcher and runbook](deployment/README.md) for a private candidate. The [base Compose file](compose.yaml) still accepts development defaults and shares a database role. It remains suitable only for local checks. The production path uses [a separate Compose file](compose.production.yaml), dedicated database roles and a TLS-terminating Nginx gateway.

Findings **6, 8 and 9** are implemented and verified locally in [the private API and translations change](openspec/changes/archive/2026-12-23-harden-private-api-and-translations/verification.md). The [sharing, drafts and browser response change](openspec/changes/archive/2026-12-23-protect-sharing-drafts-and-browser-responses/verification.md) implements findings **4 and 7** and the local baseline for **5**. [CSP preparation](openspec/changes/archive/2026-12-23-prepare-csp-enforcement/verification.md) resolved the observed inline style violations locally. The resource policy defaults to report-only. Live enforcement requires intended-host evidence and operator approval. See the [fix plan](#fix-plan-and-acceptance-criteria).

## What changed in the OWASP review

The [framework review](.agents/skills/security-best-practices/SKILL.md) identified findings 1–7 at `3ec5700`. The [OWASP review](.agents/skills/owasp-security-check/SKILL.md) at the same revision added findings 8 and 9 and identified the missing share-failure signal in finding 3. Its 20 community checklist topics cover part of [OWASP ASVS 5.0.0](https://owasp.org/projects/asvs).

| Finding | Original observation | Current disposition |
| --- | --- | --- |
| 1. Startup and database | Development defaults and a shared PostgreSQL superuser | Verified locally on the dedicated production path. Confirm grants and recovery on the release candidate. |
| 2. HTTPS and readiness | Proxy scheme was ambiguous and the loopback probe failed with a domain-only host list | Verified locally with test TLS and provider fixtures. Staging 5.3 pending. |
| 3. Admin, traffic and monitoring | No staff admission or route budgets in the local gateway. Sensitive failures could disappear from logs. | Verified locally with a test verifier and event capture. Staging 5.4 pending. |
| 4. Sharing | Permanent bearer links expose notes and reactivate on restore | Revocation and opt-in notes verified locally |
| 5. Browser headers | Incomplete frontend header policy | Inline style fixes verified locally in both modes · live enforcement pending |
| 6. Dependencies | Moderate advisory for locked `i18next` | Implemented · verified locally |
| 7. Drafts | Browser profiles retain notes after sign-out | Retention and erasure verified locally |
| 8. API work per request | Unpaginated lists and unbounded purge batches | Implemented · verified locally |
| 9. Private caching | Four authenticated reads lacked explicit cache directives | Implemented · verified locally |

### Scope and controls observed

The original reviews covered Next.js Pages Router, React, Django 5.2, DRF, allauth, PostgreSQL, Gunicorn, Nginx and Docker Compose. They examined provider login, session and CSRF handling, redirects, ownership, private records, admin access and public sharing. The application uses [local return destinations and owner filtering](backend/tea/identity.py), [allowlisted tea updates](backend/tea/teas.py) and [server-assigned ownership](backend/tea/tastings.py). The reviewed application paths used ORM queries and React rendering. The original static review found no direct raw SQL, shell execution, raw HTML insertion, upload or user-selected outbound URL handler in those paths.

The original Django tests passed with the local host list. The localhost-only GitHub test failed under a domain-only configuration. The subsequent rehearsal tested that development callback separately from the production probe and HTTPS provider flows. The original dependency scans and response-header checks remain historical evidence for findings 6 and 9.

## High priority before public deployment

### 1. Production startup and database privileges

**Implemented and verified locally · ASVS V13.** The original base stack supplied fallback credentials and debug mode. Its API role returned `is_superuser = on` on a fresh PostgreSQL 17 volume. The production [launcher](deployment/launch.py) now checks the [configuration and secret recipients](backend/config/deployment.py) before creating services. Tests rejected unsafe origins, debug mode, local callback settings and missing, weak, sample or reused credentials. Invalid process settings also failed before database creation.

[Database setup](backend/config/database.py) separates `tea_bootstrap`, `tea_migrate` and `tea_runtime`. The API receives only its own secrets and checks effective authority before Gunicorn starts. Local checks rejected extra role membership, database or schema creation, object ownership, migration-history writes and excessive sequence privileges. Unsafe schema permissions kept the gateway down. Repeated setup and migration through `0008` preserved one initialized catalog and supported sessions, tasting writes and authorized catalog edits.

A truncated import failed. A complete restore into a separate disposable project preserved accounts, a historical tasting, its original wheel and the public link. The old application password failed and the importer refused to overwrite the restored database. Follow the [transition and recovery procedure](deployment/README.md#database-transition-and-recovery) for existing data. The rehearsal used synthetic records.

### 2. HTTPS, provider callbacks and internal readiness

**Implemented and verified locally · ASVS V7, V10, V12.** The [production gateway](deployment/gateway/nginx.conf.template) terminates TLS, redirects HTTP to the canonical HTTPS origin, rejects unknown hosts and replaces client-supplied forwarding headers. Only Nginx published ports. [Django production settings](backend/config/production.py) trust this gateway for HTTPS and enforce Secure session and CSRF cookies with HttpOnly sessions. Local tests covered accepted and refused writes, safe return destinations, cancellation, invalid state, repeat sign-in and logout. GitHub, Google and Facebook callback URLs matched at authorization and simulated token exchange.

The original probe received HTTP 400 when the loopback address was outside the host allowlist. The [new probe](backend/config/probe.py) connects over loopback with the canonical Host and requires HTTP 200 with `ready: true`. It rejected redirects, detected pending migrations and database downtime, and recovered after setup. The gateway waited for readiness and denied public access to the probe and debug documentation.

**Staging 5.3 remains pending.** Local `check --deploy` reported only `security.W008` and `security.W004`. The local edge handled the HTTP redirect. HSTS is off in the reference configuration. Both warnings require documented decisions and evidence on the intended host.

### 3. Staff admission, request limits and security events

**Implemented and verified locally · ASVS V4, V6, V13, V16.** Nginx now requires a successful decision from an [external staff verifier](deployment/README.md#https-and-staff-admission) on the admin root, login and nested routes. [Django](backend/tea/site.py) still requires an active staff superuser for privileged access. With a test verifier, an admitted ordinary member was denied, an admitted superuser completed an authorized write, and a verifier outage blocked admin while public and member requests succeeded. Real MFA and recovery remain unverified.

Four independent per-client budgets cover login, provider callbacks, sharing and data operations. Each returned 429 under its test limit and recovered. A second client retained its budget. Static assets and the internal probe remained available. The 2 MiB body cap and share privacy headers were preserved. Finding 8 addresses the amount of work within an accepted request.

The original [privacy filter](backend/config/redaction.py) suppressed sensitive failures entirely. [Django now signals application outcomes](backend/config/ingress.py) to the [gateway event log](deployment/gateway/nginx.conf.template#L29). Its fields are limited to event, request class, status and generated request ID. The local capture recorded denials, failed authentication redirects, throttles and exactly one correlated share failure. No tested bearer path, OAuth parameter, cookie, secret or note appeared in the captured output. **Staging 5.4 remains pending** for the real verifier, network, budgets and alert destination.

## Medium priority

### 4. Revocation and note visibility

**Verified locally · ASVS V8, V14.** The [owner API](backend/PRIVATE_API.md#tasting-sharing) and [Privacy drawer](frontend/src/features/sharing/components/PrivacyDrawer/PrivacyDrawer.tsx) let owners inspect, issue and revoke a link. Opening the drawer never publishes a tasting. Consent to share notes applies to one link and can be withdrawn. Active URLs survive migration with notes hidden. Trash revokes the grant permanently and restore requires explicit reissue.

[PostgreSQL tests](backend/tea/test_sharing.py) cover migration, concurrent requests, stale revisions, ownership, CSRF, caching and the public allowlist. [Browser checks](frontend/browser/history/share.spec.js) cover clipboard fallback and revalidation. A visitor may retain information already seen or copied. Roll out the new serializer and migration together and prevent older workers from serving public results.

### 5. Production browser headers

**Verified locally in both modes · ASVS V3.** The [gateway](deployment/gateway/browser.conf) enforces frame-ancestors 'none', X-Frame-Options DENY and nosniff. Share responses retain no-referrer and private, no-store. Local TLS tests covered redirects, errors, duplicate headers, immutable frontend assets and rollback. See the [policy runbook](deployment/README.md#browser-response-policy).

The [document renderer](frontend/src/pages/_document.tsx) creates a fresh 128-bit nonce for each HTML response. The [shared Emotion cache](frontend/src/design-system/theme/DocumentTheme.tsx) uses that value throughout the document's lifetime. The gateway authorizes trusted style elements only, rejects inline attributes and retains same-origin scripts. Missing, invalid and duplicate upstream values cannot authorize inline styles. The error renderer uses external CSS for its message. HTML is private and no-store without reusable validators. Hashed assets remain immutable.

**Browser evidence.** The original journey reproduced 69 report-only style-src-elem events. A separate 404 had 35 element and five attribute events. The [production browser check](testing/deployment/privacy.cjs) observed **zero unexpected events and zero page errors** in report-only, enforcement and rollback runs. Isolated controls detect absent and foreign nonces and literal attributes, and verify that enforcement blocks the unauthorized styles. See the [verification record](openspec/changes/archive/2026-12-23-prepare-csp-enforcement/verification.md) for measurements and test boundaries.

**Live enforcement pending.** Keep the wider policy report-only by default. Require intended-host checks of real sign-in and avatar destinations, effective headers, hydration, overlays, projections, anonymous results and rollback on the exact candidate. Keep raw browser reports and sensitive values out of monitoring.

### 6. Translation dependency advisory

**Verified locally · ASVS V15.** The original npm audits identified [GHSA-6jcc-5g8w-32mx](https://github.com/i18next/i18next/security/advisories/GHSA-6jcc-5g8w-32mx) in i18next 25.10.10. The [updated lockfile](frontend/package-lock.json#L7613) resolves 26.7.2 with react-i18next 16.6.6. A clean install, production and full npm audits passed with zero reported vulnerabilities. English and Ukrainian switching, labels, persistence and blocked storage passed. The original review did not establish application reachability. Python pins, secrets and final image scans remain separate release checks.

### 8. Bounded collection and trash operations

**Verified locally · ASVS V2, V4.** Previously these endpoints returned entire lists and accepted unlimited purge arrays. [Scoped pages](backend/tea/pages.py) now return at most 100 records, including for archived teas. The client follows cursors to completion and discards stale or failed traversals. [Purge](backend/tea/trash.py) rejects invalid or oversized batches before deletion and rechecks ownership and deletion state. Tests covered ties, invalid cursors, concurrent restores, retries and interruption. Completed batches commit independently. A failed operation requires a fresh read and confirmation.

**Breaking rollout.** Ship the API and first-party client together. Follow the [migration and rollback notes](backend/PRIVATE_API.md) for previous array consumers. Loading a complete list still takes more requests as the account grows. Check latency and budgets on the release candidate.

### 9. Private API response caching

**Verified locally · ASVS V14.** The original four authenticated reads varied by cookie but omitted Cache-Control. [Response middleware](backend/config/private_cache.py) now enforces private and no-store for personal teas, tastings and trash, including errors and redirects. [Gateway tests](frontend/browser/history/privateLists.spec.js) checked logout, a second account, share issuance, public reads and static assets. Verify headers again at the actual edge during staging.

## Lower priority

### 7. Local recovery on shared profiles

**Verified locally · ASVS V14.** [Schema 4](frontend/src/features/tasting/services/drafts.ts) expires ordinary guest and account drafts at the next recovery after 30 days without persisted edits. Migration starts a full window for older drafts. [Local drafts](README.md#local-recovery) provides confirmed manual deletion and optional clearing after successful sign-out. Revision checks protect newer work. Unconfirmed saves remain locked for retry.

**Residual risk.** The browser cannot clean up while closed. Local storage remains readable from that profile, including when signed out. Sign-out hides account work by default. Failed cleanup produces a warning and owners can sign back in to retry. Clearing a draft never deletes the saved tasting.

## Verification results

For finding 5, eight deployment unit tests, the full disposable rehearsal and the HTTPS browser matrix passed. Each phase verified 30 distinct document values across repeated, simultaneous and conditional requests. Warm home medians over loopback TLS were 4.40 ms before the change and 3.62 ms, 3.36 ms and 3.11 ms in the three new phases. These small local samples do not predict production capacity. Recheck request-time rendering under realistic load. The frontend build, 146 unit tests, 275 Storybook checks, 19 visual comparisons and 100 browser journeys passed.

In the earlier verification of findings 4, 5 and 7, 38 Django tests, 100 browser journeys and the local HTTPS and CSP rollback checks passed. See the [local verification record](openspec/changes/archive/2026-12-23-protect-sharing-drafts-and-browser-responses/verification.md). The following earlier results describe the original deployment hardening run.

The [23 December 2026 verification record](openspec/changes/harden-production-deployment/verification.md) includes the local image IDs, fixture settings and limitations. The tested snapshot was based on `614d405` and included concurrent frontend changes. The sign-in redesign was subsequently committed as `c5fe95a`. These results describe the tested snapshot. Repeat the required checks against the exact release build and configuration.

| Local check | Recorded result |
| --- | --- |
| [Deployment tests](testing/deployment/) and [end-to-end rehearsal](testing/deployment/rehearse.py) | 7 tests passed. Fresh setup, interrupted restore, recovery, privilege checks, HTTPS, traffic limits and local event capture passed. |
| Django and OpenAPI | 31 tests passed. Schema validation passed with warnings treated as failures. The legacy localhost GitHub test passed separately. |
| Browser regression | 25 Playwright journeys passed with no skips, including drafts, publication, admin and public review. |
| HTTPS sign-in | 8 additional browser tests passed with simulated providers through the HTTPS listener, covering both the header and tasting details. |
| Design system | `npm run verify:design` passed lint, type checks, 136 unit tests, 263 Storybook checks and 19 board comparisons. Guest history and public review were inspected in English and Ukrainian on desktop and emulated phone. |
| [Release checker](deployment/release.py) | Missing, stale or failed evidence, a mock service override and absent approval blocked release. Only a complete synthetic record with simulated approval passed. |

## Fix plan and acceptance criteria

### Completed locally

- [x] **Finding 1** — Validate isolated production startup and scoped secrets. Verify role separation, repeatable migration, recovery and credential rotation on disposable data.
- [x] **Finding 2** — Verify the domain-only probe, gateway startup, HTTPS, cookies, CSRF and simulated provider flows.
- [x] **Finding 3** — Verify staff admission decisions, application authorization, independent request limits, sanitized local events and release checks.
- [x] **Finding 4** — Verify owner-only revocation, permanent invalidation on trash, opt-in disclosure and revalidation.
- [x] **Finding 5** — Verify document-specific style authorization, error pages, strict inline attribute handling, positive controls and independent rollback with unchanged framing, MIME, caching and referrer protections.
- [x] **Finding 6** — Upgrade i18next, verify peers, run both npm audits and exercise bilingual flows.
- [x] **Finding 7** — Verify retention, manual clearing, optional sign-out cleanup and exact pending-save recovery.
- [x] **Finding 8** — Bound lists and purge batches and verify complete reads and safe retries.
- [x] **Finding 9** — Enforce private response headers and verify local account isolation.

### Pending before public rollout

Keep ingress closed. Use the [OpenSpec staging tasks](openspec/changes/harden-production-deployment/tasks.md#5-combined-verification-and-staging-sign-off) and [release runbook](deployment/README.md#monitoring-and-release-decision) to record results for the same private candidate.

- [ ] **5.3 · HTTPS and identity.** Run `python manage.py check --deploy` with release settings. Verify the certificate, canonical host, edge redirect (W008), secure cookies, CSRF and internal readiness. Document the HSTS owner, scope, duration and rollout or deferral decision (W004). Resolve any other warnings. Complete real GitHub, Google and Facebook sign-in and logout with the registered callbacks.
- [ ] **5.4 · Operations and recovery.** Verify private origins, effective runtime grants, restore and rollback evidence, actual staff MFA, recovery and Django role enforcement. Tune all four budgets on the intended edge. Verify one synthetic share failure reaches the alert destination exactly once and inspect logs, traces and alerts for sensitive data.

**Release decision under 5.4.** Bind the checklist to the revision, image IDs, configuration, CSP mode and template digest, external policy and credential versions. Complete the intended-host `staging-browser-policy` control. Record a verifier, timestamp, result and redacted evidence reference for every control. After all checks pass, obtain operator approval and require `deployment/release.py` to return zero immediately before enabling public routing. The launcher leaves firewall control to the operator.

### Remaining remediation

| Priority | Work | Acceptance criteria |
| --- | --- | --- |
| Medium · 5 | Verify the wider CSP on the intended private host before live enforcement. | Zero unexpected events, passing controls, functioning real providers and avatar images, usable UI and public results, intact share privacy and verified rollback. Recheck release evidence after a mode change. |
| Release follow-up · 6 | Automate JavaScript, Python, secrets and final image scans in CI. | Record results for the actual release artifacts. |

Assign each remaining risk an owner and review date. For visible changes, select a rendered Storybook option during Explore before Propose. Reuse shared design-system components, cover English and Ukrainian at desktop and phone sizes, and run design verification and the affected browser journeys.
