# Local launch verification

**Decision on 27 December 2026. Keep public access closed.** All checks here
use disposable test data. They grant no approval for deployment, publication,
a live provider, an unattended job or a paid service. The
[follow-up register](follow-up.md) lists the evidence still needed.

## Scope and reproducibility

The starting application revision was `d48bb5f`. The two local branches share
the same product changes. Review the nine changes alone on
`codex/parallel-integration-launch-nine`. The hosting owner can integrate
`codex/parallel-integration-launch-9apply` with its existing shared history.
Never stack both branches. The standalone delivery excludes the separate
hosting plan, managed connection adapter, workflow changes and unrelated
wheel archive. It retains the local Compose path. No work was published.

| Check | Evidence |
| --- | --- |
| Scope | The test in `testing/deployment/test_launch_scope.py` compares the 154 original decisions with the release checks. It keeps all 13 declined items out. The reporting duty remains unresolved. |
| Source and brand | The inspection permission is independent of the service terms. Check the [distribution inventory](../../../THIRD_PARTY_NOTICES.md) before publishing any bundle. Product labels and operator attribution are separate. |
| Documents | The builder matched all 12 immutable preview documents with the two image contexts. Public release mode refused the preview. Use a prior commit containing a manifest for the history check. The initial application revision predates it. |
| Backend | Normal and strict verification on the integrated code at `4567619` and the scoped tree at `a512d5a` passed 112 harness tests, 322 application tests and 21 without the historical adapters. Zero failed, skipped, missing or duplicate IDs. Both trees passed all 17 stages. Scenario inventories differ with the active plans. They are counts of requirements, not test results. |
| API | The generated types and runtime validators have the same input digest. Development regeneration, pair verification, 146 response examples, 22 transport checks and strict requests passed at `319065c` and `8092c3b`. Each strict run verified 258 responses and 210 retired cases. |
| Browser | The integrated local gateway passed all 128 journeys with mock provider exchanges and a disposable administrator. This included all three providers, two entry points, authorization, publication, offline drafts, sharing and the two-tab deletion flow. |
| Free service | On `4567619` twelve new accounts completed registration, saving, history, sharing, verified JSON download and separately verified deletion. The automated rerun in `testing/deployment/free-journey.cjs` covered 3,865 HTTP requests. Every shared result went from 200 to 404. There were no third-party, payment, optional tracking, private visitor or unexpected API requests. |
| Production rehearsal | Local HTTPS, database roles, interrupted imports, rollback data, retired paths, throttling and event checks passed. The browser CSP matrix switched from report-only to enforcement and back. Each mode checked 30 documents with zero application policy violations or page errors. Real MFA, cloud access and delivery to a monitored destination are outstanding. |
| Recovery | The isolated dump and restore refused a nonempty target, a missing event and a stale watermark. Two successful passes left no restored sessions or grants. The scheduled job ran twice against the restricted database. The source stayed intact. See [rollback evidence](rollback-verification.md). |

## Backend review

The backend owner reviewed the 0014 lifecycle migration, 0015 removal
position and outbox, then 0016 terms receipt. Fresh and populated upgrade checks,
two seed runs with 170 stable IDs, 181 compatibility requests, 113 routes,
16 v2 resources and 26 schema operations passed. Readiness remains on v1.
Historical product operations remain unavailable.

| Review | Owner, boundary and retest |
| --- | --- |
| Responsibility | Accounts owns provider identity, proof and session invalidation. Terms owns the release digest and receipt. Account data owns the read, export and erase operations. The two-device and delayed callback tests passed. |
| Extension | Retention owns the fixed cutoff and journal format. The daily task and manual purge call the same locked removal path. A restore that wins the race keeps the tasting private. A later retry cannot recreate it. |
| Substitution | Direct JSON and negotiated owner snapshots use the same fields. Both reject unexpected fields and duplicate JSON names. File and object journal tests require the same sequence and conflicting-write refusal. |
| Interfaces | In `accounts/data/services.py`, calling a marker helper directly failed the dependency rule. Commit `3f8b208` routes expiry through the account service. The regression fixture in `testing/backend/tests/test_boundaries.py` rejects that import and three other prohibited dependencies. |
| Dependencies | The export snapshot receives authorization and rendering as inputs. The erasure transaction takes the owner and identity locks, then locks teas, tastings and grants in primary key order. Erasure records the removal in the same commit. A failed operation rolls back proof and data. |
| Reuse | Sharing and trash write opaque events through retention. The service delivers them after commit. Replay uses an independently verified watermark. Lost acknowledgments, missing entries, repeated delivery and stale grants have separate tests. |
| Simplicity | One read-only repeatable snapshot keeps an export consistent during a concurrent save. Verification redirects never submit deletion. No new daemon, duration setting, tracking service or payment path was introduced. |

The backend maintainer retains the four existing [compatibility directives](../../../testing/backend/README.md#compatibility-exceptions)
with their tests and removal conditions. No exception was added. The
[account review](../archive/2026-12-28-implement-account-data-management/tasks.md) and
[provider review](../complete-production-authentication/verification.md)
record the permission checks and concurrency cases.

## Frontend review

The shell owns the drawer. Accounts owns the registration and rights flows.
The shared HTTP client owns media, discovery and schema checks. Their detailed
[screen review](../archive/2026-12-28-implement-account-data-management/frontend-review.md)
and [story comparison](../archive/2026-12-28-implement-account-data-management/tasks.md#shared-comparison-and-file-review-27-december-2026)
cover keyboard focus, reflow, unavailable data, dialog dismissal and the
three languages. No physical phone was used.

- Readability. The three sections follow the selected order. Export and
  deletion have explicit verification steps and distinct button labels.
- Predictability. Hide the previous member during rechecks. Rediscovery
  invalidates old pending actions. Retry reloads the same route if the
  current bundle cannot verify the new terms. A network retry keeps the page.
- Cohesion. Account state, verification purpose, cancellation and progress
  remain with the account controller. Draft cleanup remains with tasting.
- Coupling. The header uses session state. The HTTP client reads closed
  generated account schemas in both media. It leaves unrelated calls on
  their configured validation policy.
- TypeScript. Generated operation types, narrowed optional controls, explicit
  callback inputs and owner checks keep the client contract aligned. The
  architecture checker enforced the seven-file rule. Size and grouping
  warnings remain advisory. No new exemption was added.

## Recheck each revision

Follow [the verification commands](../../../testing/deployment/LAUNCH.md)
and [the frontend checks](../../../frontend/verification/README.md).
Keep the exact revision, full source digest, input digest and per-variant
results in the local `frontend/test-results/api-contract.json` generated
after the last commit. Do not copy that report into its own source tree.
The report becomes stale after any tracked or nonignored source edit.

The local tests reject missing or changed evidence, unsupported conditional
decisions, stale approvals and an earlier candidate's rollback approval.
The production profile, trusted receipts, host, release images and independent
decision do not exist in this local checkout. The release checker must still
receive them through the protected channel.

## Verification repeat

The scoped checkout at `a512d5a` passed `npm run verify:frontend`, including
format, lint, types, 384 unit cases, the production build, `verify:design`,
364 Storybook cases, all 19 visual boards and the continuity checks.
The checker reported 116 advisory warnings. Both worktrees passed all
128 cases in `npm run verify:journeys` against the isolated gateway on port
8620. The source, browser cases and application services match in both.
The gateway serves the integration checkout with the same development
settings. Both runs included the disposable admin publication case.

Revision `d93e9ba` passed all 46 deployment tests on the shared branch,
including managed configuration cases, followed by isolated recovery
and repeated scheduled cleanup. The seven notice builder tests also passed.
The [shared study decision](../archive/2026-12-28-implement-account-data-management/tasks.md#prototype-ownership)
is separate from these successful checks.

## 29 December 2026 · account and launch study review

The [account worker’s retention record](../archive/2026-12-28-implement-account-data-management/tasks.md#prototype-ownership)
still applies. Compared with `c107b2ba`, the shared study retains its
original story ID. Only the two brand labels now read the common display
name. The words and review styles are unchanged. Keep all 28 studies.
The accepted one-page account still groups data, export and deletion.
The later navigation change moved Account to the profile menu. The study
shows the earlier drawer. Production checks follow the current menu.
The notice and registration flows retain the selected layout.

### Ownership and review

The account feature owns the session offers and the hook. The design system
owns ProviderActions and NoticeBody. The shell composes these on the two
sign-in surfaces and on full notice pages. No route, token or visual
baseline changed for this work.

- **Readability.** The sign-in hook keeps three typed decisions and the
  older-session fallback in one place. Existing labels and icons remain.
- **Predictability.** The chooser and tasting details use identical order.
  No providers means no header prompt and an explicit recovery action in
  Details. Refresh cannot restore stale decisions.
- **Cohesion.** Read forms from the negotiated session. Reuse the shared
  button row and the existing notice paragraph. The deletion fragment
  belongs only to a full page.
- **Coupling.** No browser vendor dependency, persistent switch or identity
  inference. The server verifies credentials, offered routes and proof.
- **TypeScript.** The generated keys and validators agree. A partial set of
  decisions cannot enable missing providers. The reviewed legacy case
  requires an actual offered action.

### Verification on `dae5f4f6`

The development Storybook showed the signed-out privacy target in English,
Ukrainian and Czech at 1440 × 900 and 390 × 844. Six accessibility scans
passed. Live tasting interactions verified two, one and no providers.
The catalog includes Molecules / Provider actions, Pages / Live tasting
guest variants, Member drawer, Notices, Registration and Account. The
provider stories check keyboard order, focus return and localized names.

Across the built catalog, 51 launch and provider stories passed 258
checks at those two sizes. The matrix used all three languages except
where a story fixes its locale. No horizontal overflow, page exceptions
or axe findings for the WCAG A and AA rules through 2.1 were observed.
This is automated coverage. It does not certify full conformance.
The six runs of A · One page opened the account, cancelled removal,
dismissed a notice with Escape and registered after checking acceptance.
All twelve disposable free journeys completed sharing, export, permanent
account erasure and denial of the previous public link. Exchanges used
simulated providers. No approved release or cloud operation followed.

`npm run verify:frontend` passed lint, types, format, the production build
and continuity. The architecture inspection reported 206 advisory warnings.
The run included 786 unit cases, 812 catalog checks and 19 visual boards.
The separate architecture suite passed 45 tests. The browser check for
correcting an invalid save timed out on a preliminary checkout. It passed
unchanged on the combined revision. No baseline or timeout was adjusted.

The separate `npm run verify:design` passed the same 786 unit tests,
812 Storybook checks and 19 visual boards. The local run of
`testing/deployment/journeys.sh` used the installed dependencies and
Chromium. It skipped only the two installation commands. Both halves
of `npm run verify:journeys` passed, with 174 cases including the 100
required cases. The extra 13 flag-enabled cases also passed. The gateway
verified GitHub alone, GitHub with Facebook, Google alone and all three
providers disabled. Only the GitHub-only combination is for production.
