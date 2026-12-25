# Verification record

## Starting point

The application and client came from `e902b865a32f632d0c814690b4bd64e5d701575f` on main. The index was clean. Unrelated local skill folders, skills-lock.json and the frontend plan stayed in the original checkout. Only this untracked plan was copied to the repository-local OpenSpec root in the sibling integration worktree, branch `codex/parallel-integration-principles-d25`, commit `2338f4d`. The two trees had identical backend and client sources. Production hardening retains deployment ownership and the wheel change retains renderer ownership. Frontend restructuring has its own checkout. Strict validation passed 22 items in the original and 21 in this checkout without that frontend plan.

| Frozen input | Git object |
| --- | --- |
| Original comparison revision | `4e258406b4abc115227e2259398ab947a5edc74b` |
| Client | `7f0daae3d9ffdfcffcc1577c91e208d3c46168d5` |
| References | `fb6cf532529a09acd5e5c9bec759414477437807` |
| Relocations | `abcc29a762047e1b351b84e5378da1424daf5418` |
| HTTP probe | `5630a21cec75b3cf7ad7d9f9f60f84fbe01be283` |
| Migrations | `bde71a5e45d546d01db8ecba90f69ab5170f1d87` |
| Seeds | `39cb8cfd14c3773c8690fe671994243b7cde4a27` |
| Existing specifications | `d17e914e37d14ceff806ceff43ffa4b999f39dae` |

On the plan commit, Python 3.12.2, Ruff 0.14.10, Docker 29.5.3 and Compose 5.1.4 ran both verifier modes with identical passing reports. All stages completed including cleanup, zero findings, nine migrations, two seeds with 170 stable IDs, 23 schema operations, 180 HTTP requests, 112 routes and ten model snapshots. Direct discovery under testing/backend/tests passed all 47 tests. The Django runner started 38 mapped originals and 64 additional tests, no missing, duplicate, skipped or failed tests. The baseline ID digests below cover sorted IDs joined by LF without a final newline.

- Harness `6bd412fa69080c127dee47919c63affa7766b00bed589bafb0e6911ce32ca1d1`
- Django `f31dbbd3bf133e6cdc7e5c382dbd64f24db7c795911f9df21600a6e78441b045`

The upgrade check passed both ways with four users, 104 teas, four tastings, two grants, 84 permissions and 42 migration records. It preserved signed sessions, links, draft and cursor. Eight deployment unit tests passed. External callers to preserve include launch.py importing config.deployment, the rehearsal importing config.database.verify_runtime, mock_wsgi.py importing PROVIDERS and profile, the deployment application calling publish and payload, and the configured accounts adapter.

The [previous coverage index](../archive/2026-12-24-refactor-backend-by-feature/coverage.md) identifies 396 original and 15 verification scenarios. The inventory still reports those exact totals. Rows 123, 157 and 159 carry prior typography and Ukrainian terminology discrepancies. Keep the 27 new design scenarios and the active deployment and wheel deltas separate.

Discovery on the frozen client found 100 cases. Separate disposable mock projects passed 99 normal cases and one publication case with browser-admin. Both used synthetic credentials and were removed with their volumes.

## Review contract

Followed both instruction links and checked the architecture table against production imports, including the two sharing output-only edges. Four stage contract tests passed. The rating and consent examples in the verification guide trace the caller, access, transaction and disposition. The harness milestone can demonstrate failures. Only full clean verification and review can close the work.

## Test retention

The initial supplemental file has 64 Django and 47 unittest IDs with SHA-256 `ab64821bf1a7c864a7f85356ea93b2bc9ba94df242c8424838bd1e4ccc331468`. Compared all 55 actual harness starts with the 47 baseline cases and eight new cases. After correcting import formatting the root command passed, including 102 actual Django starts. test_inventory exercises replacement, totals, moves, early exit, outcome capture and the 38-only case. The collector reports the parent ID for failed subtests to keep inputs private. The CLI will require the harness ID comparison in group 9.

## Complexity

Eight style fixtures passed with explicit config and automatic discovery. At McCabe 10 and 11 only the latter triggered C901. At 12 and 13 branches both triggered C901 and only 13 triggered PLR0912. The pin, excludes, missing-tool and invalid-config controls remain in effect. The full read-only scan found exactly definitions (12), forbidden (11) and changed_path (11), all in the verifier. These stay visible through detection.

## Settings and accounts controls

Worker f7d856d from 9053827 added two test modules. Sixteen account tests passed on PostgreSQL, including all provider names, a removed-provider negative control, callback and exchange URIs for both host types, both local flag settings, identity reuse and failure outcomes. Reproduce with `python manage.py test tea.features.accounts.tests` in the disposable API. The exchange and profile calls are stubbed. In harness discovery use `-p test_configuration.py` to run six isolated job and failure probes. The effective settings and validation order passed. Two subtests of test_base_settings_are_isolated failed as expected. API mutated all four structures, migration mutated middleware, logging and databases. Both jobs shared all four nested structures with the base.

## Boundaries, duplication and behavioral contracts

Three separate worker branches started at 9053827. Reviewed and merged 1931521 (boundaries), af70850 (principles) and 9a51338 (behavior, following f7d856d). Both checkers use the same path resolver. All 29 boundary and 13 principles fixtures passed together. Two original cycle fixtures use the real public symbols and now require the additional illegal edges and query-to-service finding as well as the original cycle and tasting guards. No original test ID disappeared. Repeated scans agreed, including two distinct hash seeds for the principles stage. Twelve new boundary cases had failed against the previous checker. The supplied-data snapshot probe ran without Django. The six policy sites and one output dependency appear in the [register](review.md). No exact duplicate body or unsupported common helper was found.

The [behavior fixtures](../../../testing/backend/behavior.md) verified actual lock waits with pg_blocking_pids, both orderings for competing changes, replay and consent precedence, rollback, sparse data and exact fields. All but the new rating assertion passed in 81 focused and 122 complete Django tests. PATCH made 6, 10 and 25 SELECTs at 1, 5 and 20 groups with 1 lock, 1 update and 1, 5 and 20 separate pick reads. All results matched fresh reads. Private and public detail each used 3 reads, 0 during serialization. Removing pick prefetch triggered 5 unexpected queries at size 5.

## Detection checkpoint

At `1c05087785058057bfebc5128db429b97a0a2a34` both root commands exited 1 with byte-identical reports, all 17 required stages present once, no blocked execution and successful cleanup. Boundaries reported T1. Principles reported two sites each for C2, C3 and S1. Lint reported V1–V3. Of 89 harness tests only C1 failed, in both subtests. Of 122 Django tests only T3 failed. The 47 and 102 starting tests passed. No skips, missing or repeated IDs. The other issues C4, D1, W1, T2 and S2 were found by tracing callers. See the [review](review.md) and [fixture map](scenarios.md). The 180 HTTP cases and all original compatibility checks passed.

The supplemental digest was `3c914ad5063732742a09e5de9ca0fdf5046e30c31cdfe9c641517620461e721d`. Checked the full diff from 2338f4d for production changes. Only guidance, Ruff settings, tests, harness and this change's evidence differed. Original references, probe, client, deployment, legacy list, existing specifications and product sources were identical. This is the detection checkpoint only.

## Verifier corrections

At `3766e3122e276ac1650a5188d03a9d594927838c` Ruff and formatting passed all 144 current sources. The checker produced identical rule keys and lines on all 29 prior boundary fixtures and the application before and after the extraction. The new nested alias and decorated view case and first-difference cases passed. Compared both complete reports byte for byte with the detection run after accounting for the two added tests and removal of the three C901 findings. The remaining failures are exactly C1–C3, T1, T3 and S1 in application code. All original tests and verifier controls passed. The one skip decorator exercises a nested negative-control suite and no discovered test was skipped. No exclusion or allowance changed. Production work begins from these sources after the checklist commit.

## Accounts and job settings

Workers started from `f69832f0866263e9f207c4938e68f69c2fd682fa` with the harness checkpoint complete. Reviewed efb49de for C1–C4. config/social.py owns the inventory and retry path without Django dependencies. Accounts selects the adapter in one function while preserving request-time host enforcement. Middleware is constructed once per job and database, provider and logging trees are independent. Standard-library preflight, development, callback, production and mock WSGI imports passed, including adapter resolution, session cache control, CSRF and rejected logout. Both isolation subtests now pass, effective values and failure order unchanged. Repeated all 91 harness, 16 accounts and eight deployment cases on integration. The worker's full run retained only T1, T3 and S1.

## Observation representations

Reviewed fba5627 for T1. The input and output serializers consume neutral field declarations from tastings/serializers/observations.py. Only input applies strict validation and normalization. The exported names, GroupData shape, request components, examples, numeric limits, field help and explicit allowlists remain. Focused detail and submission cases cover exact input errors and metadata exclusions. On the worker 15 focused tests passed. The full verifier cleared T1, matched the 180-request transcript and 23 operations and kept the expected C1–C3, T3 and S1 in that independent checkout.

## Wheel seeding

Reviewed 01fd8b2 for W1. The schema-read assertion first failed at two reads. After the change all 16 wheel tests passed, including every original position, edited positions and labels, both new branches, rollback, retry and simultaneous print expansions. The head lock and atomic publication remain. Repeated seeding retained 170 stable IDs and snapshot digest `8ac5b0405dfacd070d534b459c89265e8cf33a32800cb418fc65d557181c9f1b`. Historical readers performed zero live reads. Eligibility follows ring ancestry and color follows the nearest colored ancestor. The worker's full run retained only the known findings outside wheels.

## Database jobs

Reviewed a18428c for D1. config/database.py keeps dispatch, tables, job locks, migrations, seed ordering and verify_runtime. database_roles.py provisions roles under the session lock. database_access.py applies privileges transactionally and verifies identity, relations and sequences. Compared 20 SQL statements ignoring whitespace. Seven new DatabaseTests use independent privilege expectations, process and failure controls. All 98 harness and eight deployment cases passed on integration. The worker's full run retained only T1, T3 and S1 on its own base. The local rehearsal passed fresh setup, effective privileges and rejection controls, restore, rollback, rotation, HTTPS, forwarding, staff policy, limits, events and cleanup. External staging remains with the deployment change.

## Result loading and corrections

The combined run before a7a43f4 retained just T3 and S1. Reviewed the caller-supplied scope in with_tasting_details and a separate active lock before parsing. Sharing still owns token and grant access. At a7a43f4 the worker passed 45 focused and 128 full Django cases. Integration passed 19 direct correction, scope and result cases plus 195 HTTP comparisons with the Apply base. Injected write and response exceptions rolled back group edits, notes and rating. The corrected owner response matched a fresh GET.

| Groups | Original SELECTs | Final SELECTs including one lock | Pick queries before and after | Rating updates |
| --- | ---: | ---: | --- | ---: |
| 1 | 6 | 4 | 1 individual to 1 batch | 1 |
| 5 | 10 | 4 | 5 individual to 1 batch | 1 |
| 20 | 25 | 4 | 20 individual to 1 batch | 1 |

The lock query has no joins. Two group changes plus notes used four reads and three writes. Owner and public loading each retained three reads and zero serialization queries. History retained five. Independent review identified a possible query-plan dependency in pick ordering. Compared descending UUID picks in alternate orders at untracked, 1, 5 and 20 groups with sequential scans on and off on the original and new loaders. Both returned insertion order. Follow-up 24a449c orders the batched picks by primary key and asserts this order across owner GET, PATCH and anonymous GET.

## Sharing and trash

The integration run before f157cfe retained only S1. Reviewed S1 and S2 at f157cfe. Rotation assigns a new value once and callers choose the save fields. Issue accepts a missing header and reuses an existing grant. Stale consent never reads the body. An absent DELETE does not rotate. Withdrawal and trash share revocation, with trash rotating once even for a private tasting. Restore locks only the owner's deleted row and leaves the old URL invalid. The active lock comes from core tastings. The 38 focused and 131 full worker Django cases passed. Integration repeated private cache, consent, revocation, cross-owner, wrong-state, rollback, 100/101 IDs, duplicates, ascending confirmed locks and all four PostgreSQL contention tests. The worker retained only the configuration failures already fixed on integration.

## Combined source review

Group 17 passed at `aa306b1a4be0803e8a34424b1800b1bd7ee3b86d`. The [inventory](inventory.md) accounts for 149 Python sources plus unchanged migration history. Review covered the five additions and original methods. The final gate in this group passed all 17 stages, including 99 harness and 135 application tests. All issue dispositions are in the [review](review.md). No source allowance was applied.

## Acceptance candidate

All final runs use `3b38d87c234df54341ee751ee109a3a9bc5f80d3`. Its sources match aa306b1. Later commits record evidence and completion only.

| Identity | Value |
| --- | --- |
| Backend Git tree | `2cb82261d669b40f49edda18a73c09b230413bd8` |
| Verification Git tree | `dbbaf87c2a628f85d581fd39891c3eeddd1b08de` |
| Unchanged client Git tree | `7f0daae3d9ffdfcffcc1577c91e208d3c46168d5` |
| Supplemental test SHA-256 | `71e4d6bf708b46075ca46c2ba955de999121fadb52009caa1437285196592d06` |

### Backend acceptance

- Both root commands exited zero with identical text and exactly 17 PASS stages. Boundaries, principles, lint and format reported zero findings. Reference, scenarios, harness, HTTP, build, database, migrations, seed, system, drift, tests, schema and cleanup passed. The manual review is recorded separately.
- Direct unittest discovery passed 99 harness tests. Independently compared the actual starts from both runners by set equality and count. The 99 harness and 135 Django IDs equal the protected lists exactly, including all 38 original mapped tests and 97 supplementary Django IDs. No skips, duplicate starts, unregistered tests, expected failures or relocations added.
- The unchanged original probe matched 180 requests covering 23 operations, 112 routes, six named reversals and ten model snapshots. The comparison includes status, headers, raw response text, cookies, resulting rows, redirects, slash handling, OPTIONS, unsupported methods and media, empty success, owner, foreign and anonymous access. Schema comparison retained operation examples, field contracts and response shapes.
- The additional comparison used the same deterministic transcript in memory against a Git export of e902b86 and the candidate. Both used disposable databases and PYTHONHASHSEED=0. After the rating correction, added notes and temperature, cleared rating and temperature, rejected a late missing group, read the unchanged row, denied a malformed foreign edit and conflicted on a changed replay. Created a 20-group tasting alternating descending and ascending Lemon and Rose IDs with sparse strengths, corrected its rating, read it as owner, issued a grant and read publicly. Before withdrawal, submitted invalid consent with stale and current revisions and reread the grant and public result. All 195 exchanges and the resulting rows matched. No sensitive output is retained here.
- Nine migration hashes and the applied ledger matched. Schema dry run and command discovery passed, including seed_wheel, ten application model registrations and admin controls. Two seed runs retained all 170 keys and the original versions. The upgrade report matched the initial report byte for byte. Original data, signed sessions, grants, cursor, draft replay, model identity and permissions survived. Original code read the candidate writes on a copy without migration. Counts included 104 teas, four tastings, two grants, four users, 84 permissions and 42 migration records.
- Compared protected paths with e902b86. No edits to existing specs, migrations, seeds, references, relocation maps, HTTP probe, deployment callers, client, stories, baselines, dependency manifests or lock files. No additional skip in a real suite, lint exclusion or legacy entry. The isolated skip in test_inventory is a negative control for skipped-test detection.

### Local deployment

Eight deployment unit tests passed. The loopback rehearsal passed clean setup and readiness, effective role and privilege restrictions, repeated provisioning, normal writes, secret scope, interruption and recovery, restore, rollback and rotation. HTTPS, forwarding, staff admission, request limits, local monitoring and recovery passed. The privacy rehearsal exercised report-only, enforce and report-only again with an existing tab, direct and gateway documents and negative controls. Each phase observed 30 distinct documents with zero application policy violations or page errors. Both procedures cleaned up their own projects. No external deployment or provider was contacted. The separate production hardening change still owns its staging evidence.

### Gateway and original client

- Used separate mock projects on loopback 18762 and 18763. Confirmed readiness, BASE_URL and MOCK_OAUTH=1. The second project used a disposable browser-admin and TEST_ADMIN_PASSWORD, then removed the project and volume. The publication case changed the live wheel during a guest session and checked the historical result, grouped strengths and public version.
- On both e902b86 and the final sources, repeated three additional journeys on disposable mock data. Cancelled and blank-name edits made zero writes. A producer survived drawer dismissal at widths 768, 390 and 320, one save and reload retained year 2025, and a new tea without a year returned null. Private review rendered an 840 px wheel at (300, 54) with two 270 px panels. In a separate anonymous context, infusion 3, its two choices and strengths 4 and 2 persisted across Ukrainian and 390, 740, 320 and 1440 widths. No rating editor or private request appeared. Clearing rating 4, assigning Lemon to groups 2 and 5, entering 95 and 80 and toggling tracking off and on produced the same sparse saved data and receipt.
- Exported four separate copies with git archive. Each used a fresh database and the gateway on loopback 18768 in sequence. Development, GitHub callback and mock stacks reloaded a temporary CSS property in an already open tab. A temporary module marker showed Gunicorn reloaded, readiness returned 200 and the complete wheel digest stayed stable within each project. Only mock had mock_wsgi mounted. The callback listener used loopback 18771 to avoid taking the developer port. It rejected unrelated paths with 404 and redirected the callback with 302. Standalone web and API had no source mounts or reload flag. Edits to the export had no effect. Recreating the project with its volume preserved the wheel. Stopping PostgreSQL or temporarily marking migration 0009 pending returned 503 and recovery returned 200. Repeated the callback and standalone checks on e902b86. Removed all four temporary copies and their project resources.
- Compared the discovered IDs on both gateway projects with both initial lists and matched each reported successful case back to its ID. The 99 regular journeys and one publication journey all passed on both revisions. No skipped, missing or repeated case. Coverage included login, session transitions, guest drafts, new and existing teas, save recovery, history and corrections, profile parity, private pagination and caching, consent, anonymous revalidation, archive, revoke, trash, restore and purge.

### Design and build

The client tree is unchanged. Ran `npm run verify:design` then `npm run build` sequentially in frontend/. Lint and source boundaries, typechecking, tokens, 146 unit cases across 39 files, 275 Storybook checks and all 19 reference boards passed. No baseline was updated. The production build succeeded with the existing module-type and automatic static optimization warnings. No UI, token or component change is part of this backend work.

Used the developer Storybook on loopback 18767 and the static catalog from the verification command. Exercised 19 stories at 1440 × 900 and 390 × 844 with English and Ukrainian requested. Compared all 76 render results in each run for story ID, language, viewport width, document width and wordmark weight. All matched and no document exceeded the viewport. The shared-profile fixture forces Ukrainian. Verified its English equivalent through the Taste profile tab on pages-review--public at both widths. The three key stories below also matched visually in the two runs. Their desktop and phone comparison sheets were byte-identical in each language.

| Story ID | Inspection |
| --- | --- |
| pages-history--desktop | Filter chips and history cards, scrolling filter strip and bottom bin at phone width |
| pages-review--spring-wheel | Owner actions, rating, wheel and grouped choices. On phone the details switch and bottom action remain present. |
| pages-review--public | Shared choices, public notes for the consenting fixture, no owner editing actions or rating input |

Additional IDs used the prefixes `pages-history--` with comparison, `pages-live-tasting--` with spring-wheel, spring-profile and spring-tower, and `pages-review--` with spring-profile, spring-tower, shared-profile, shared-tower, shared-intensity, session-intensity, public-partial, no-measurements, missing-wheel, untracked, twenty-groups and long-shared-title.

### Existing specification differences

The [scenario mapping](scenarios.md) matches all original identities and maps the 15 existing verification scenarios and 27 new scenarios separately. Application contracts and current client results matched the starting behavior. Three prior discrepancies still apply.

| Row | Observed on both revisions | Existing requirement |
| --- | --- | --- |
| 123 | Header brand weight 700, verified in browser/tokens.spec.js and both catalogs | Weight 500 |
| 157 | Відстежувати проливи and no dedicated Edit infusions action, verified by browser/language.spec.js | Настій terminology and editing action |
| 159 | Усі проливи in Ukrainian review, verified in browser/language.spec.js and review stories | Усі настої |

These are existing client differences from the specifications. No product requirement, test expectation, design asset or user-visible behavior was changed to conceal them. The 27 new verification scenarios and 15 existing verification scenarios passed the controls or recorded review in the mapping. The 396-row reconciliation preserves previous visual observations for unchanged UI-only cases as described there.

### Decision

Accept the local backend candidate for review. Fifteen confirmed findings closed. No remaining confirmed design finding, missing mandatory run or new observed difference. The checked backend, harness and client identities appear above. Both strict OpenSpec validations and diff whitespace checks passed. No merge to main, remote operation, live provider, staging change or deployment was needed. Six worker checkouts were removed after confirming their clean tips were ancestors of integration.

To roll back the refactor, restore the application release from e902b86 with its original client and environment. No schema reversal or reseeding is required. The populated rollback check also proved the earlier reference revision could read writes made by this candidate. Follow the existing deployment recovery procedure for operational rollback.
