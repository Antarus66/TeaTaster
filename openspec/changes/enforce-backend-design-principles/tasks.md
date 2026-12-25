# Tasks

Follow the [design](design.md) and [verification scenarios](specs/backend-architecture-verification/spec.md). Paths under a named feature are relative to `backend/tea/features/`. Run Python commands from the repository root.

| Groups | Deliverable | Exit condition |
| --- | --- | --- |
| 1 | Baseline | Original behavior and test identities recorded |
| 2–9 | Harness and initial review | Every check active and demonstrated before implementation edits |
| 10 | Verifier repairs | Verifier findings resolved before production work |
| 11–17 | Backend repairs | Every automated and reviewed violation resolved |
| 18–19 | Integration | Same candidate passes compatibility and client comparisons |

For groups 10–17, each owner records the finding, focused test, result and relevant documentation with the change. After each unit run `python3 testing/backend/verify.py`. Compare with the pre-fix register, stop on a new failure and keep known failures visible until fixed. The integrator owns the shared inventory, verification record and task status. Only a clean combined revision is eligible for integration.

The table maps each [requirement](specs/backend-architecture-verification/spec.md) to its first checks and the work that proves the result on the combined candidate.

| Requirement | First checks | Verification and closure |
| --- | --- | --- |
| Mandatory backend design checks | 2.3, 5.1, 9.1–9.5 | 10.5–10.6, 18.2 |
| Responsibility and dependency boundaries | 4.1–4.10, 5.5–5.6 | 10.1–10.2, 17.3, 17.10 |
| Stable extension and substitution contracts | 2.3, 5.7, 7.1–7.8 | 11.1–11.7, 12.1–12.5, 18.7 |
| Narrow consumer interfaces | 4.8, 8.3–8.9 | 14.1–14.6, 16.1–16.8, 18.4 |
| Duplicate logic and unnecessary complexity | 5.2–5.9, 6.1–6.5 | 10.1–10.6, 13.1–13.6, 17.9–17.10 |
| Regression test retention | 1.4–1.6, 3.1–3.9 | 9.2, 18.1 |
| Bounded tasting result loading | 8.1–8.6 | 15.1–15.7 |
| Design review and compatibility evidence | 1.1–1.10, 2.4, 9.6–9.10 | 17.1–17.10, 18.1–18.8, 19.1–19.10 |

## 1. Freeze the behavior and test inventory

Start here. The integrator writes only the change's `verification.md` during this group. Keep the application, harness, references and other changes untouched.

- [x] 1.1 Record the Apply base SHA, branch, dirty paths, OpenSpec root and active changes. Compare the backend with `e902b865a32f632d0c814690b4bd64e5d701575f` and explain any intervening differences.
- [x] 1.2 Verify local access to `4e258406b4abc115227e2259398ab947a5edc74b` with Git. Record digests of the reference directory, relocation maps, HTTP probe, migrations, frozen seeds and existing specifications.
- [x] 1.3 Follow `testing/backend/README.md` in an isolated Python 3.12 environment. Check Ruff 0.14.10, Docker, Compose and the availability of the disposable PostgreSQL stack.
- [x] 1.4 Run `PYTHONPATH=testing/backend python3 -m unittest discover -s testing/backend/tests -v`. Capture the distinct harness test IDs, discovery root and outcomes. Reconcile the 47 observed at planning.
- [x] 1.5 Run `python3 testing/backend/verify.py` and its `--strict` form. Record each stage, zero source findings, no skips and successful cleanup. Resolve missing prerequisites before continuing.
- [x] 1.6 Collect started Django test IDs through `compatibility.test_inventory` on the isolated stack. Partition original mapped tests and later additions. Reconcile 38 plus 64 at planning and inspect any missing or renamed case.
- [x] 1.7 Run `python3 testing/backend/upgrade.py`. Record forward reads and backward reads after candidate writes, including model inventory, signed state and migration ledger.
- [x] 1.8 Run `PYTHONPATH=backend python3 -B -m unittest discover -s testing/deployment`. Record outcomes and inventory the launch, mock WSGI, social adapter, command and fixture imports that must survive.
- [x] 1.9 Record scenario identities by capability, requirement and scenario. Separate the 396 original rows, 15 existing verification rows, later additions and active deltas. Link the three prior UI discrepancies to the archived evidence.
- [x] 1.10 Record the unchanged client SHA, baseline browser discovery and results on the disposable mock stack. Run publication on a separate fresh project with `browser-admin` as described in the root README. Confirm every discovered case has an outcome and no real credentials were used.

## 2. Define the enforcement contract

After group 1, the integrator owns backend guidance, `testing/backend/README.md`, `contracts.py` and its contract tests. Reserve `verify.py` for group 9.

- [x] 2.1 Add the seven review questions from the design to `backend/AGENTS.md` and the backend section of `openspec/architecture.md`. Follow links from root and backend instructions to verify both lead to the same checks.
- [x] 2.2 Document the direct dependency table including sharing's two representation-only model imports. Compare every production cross-feature import with its permitted caller, layer and symbol.
- [x] 2.3 Specify `principles.check(root)` and the existing stage result contract. Add fixture assertions for pass, findings, blocked execution, malformed results and immutable diagnostics in `tests/test_contracts.py`.
- [x] 2.4 Define the manual review record in `testing/backend/README.md`. Walk a rating correction and a consent failure through the template and verify it captures access, dependencies, transaction, evidence and disposition.
- [x] 2.5 Document the two distinct milestones of demonstrated detection and final acceptance. Check that the instructions never approve a failed or incomplete run and keep the legacy inventory empty.

## 3. Protect every regression test

After group 2, the verification owner edits `testing/backend/compatibility.py`, the supplemental inventory, suite collection helpers and their tests. Groups 4–8 can prepare separate checks. The integrator connects the harness runner in group 9.

- [x] 3.1 Add `testing/backend/required_tests.json` outside `reference/` with independent Django and harness sections from group 1. Compare membership with captured IDs after removing mapped originals exactly once.
- [x] 3.2 Validate the supplemental inventory and its reviewed digest. Test missing input, duplicate JSON keys, malformed IDs, overlapping protected identities and a silently shortened inventory.
- [x] 3.3 Collect actual harness test IDs and outcomes using normal unittest discovery. Compare with the verbose baseline and demonstrate that a successful summary line alone cannot pass.
- [x] 3.4 Retain the Django runner and extend its report with safe per-test failure information. Check that a failure before any test and a partially executed suite both produce nonzero results.
- [x] 3.5 Compare actual IDs with the union of original mappings and supplementary expectations. Test the 38-only simulation and require all missing additions to be identified without raw logs.
- [x] 3.6 Simulate deleting a protected test and adding two unrelated tests. Require failure in each suite despite the higher count. Confirm an additional passing test by itself remains valid.
- [x] 3.7 Test skipped, duplicated, failed and errored cases, expected-failure masking, unexpected successes and mismatched totals. Assert suite-specific diagnostics without assertion payloads.
- [x] 3.8 Support reviewed one-to-one relocations without editing the original inventory. Test valid moves, conflicting targets, unknown sources, old and new copies running together and a missing target.
- [x] 3.9 Document the additive registration and relocation procedure in `compatibility.md`. Reproduce it on a fixture and verify an ordinary run cannot rewrite either inventory.

## 4. Enforce directions and narrow interfaces

After group 2, the boundary owner writes `testing/backend/boundaries.py`, `boundaries.md` and boundary fixtures. Keep existing public checker functions callable while adding rules.

- [x] 4.1 Add legal fixtures for all documented feature edges. Verify a new isolated feature remains valid and tests can exercise multiple features without creating production edges.
- [x] 4.2 Reject undeclared acyclic dependencies. Confirm accounts importing collection and wheels importing collection fail independently of cycle detection.
- [x] 4.3 Test sharing's approved public output model imports and reject their use from unrelated service code. Verify the approved tasting read, lock and observation contracts remain usable.
- [x] 4.4 Reject private cross-feature helpers through direct, relative, aliased, local and module-qualified imports. Confirm a private helper within its own feature remains legal.
- [x] 4.5 Extend transport protection to feature validators and snapshot readers. Reject DRF response and Django HTTP imports while accepting domain errors and legitimate field parsing in serializers.
- [x] 4.6 Reject query-to-service imports and direct ORM mutations in queries. Exercise aliased managers and filtered querysets alongside permitted dictionary updates and read-only filters.
- [x] 4.7 Reject model or database imports in pure snapshots. Confirm the snapshot builder and both readers operate on supplied data and existing ORM validation in feature models remains valid.
- [x] 4.8 Guard output serializers from submission-only validators and private input inheritance. Test both a prohibited dependency and a shared neutral field declaration.
- [x] 4.9 Check layer packages, registry imports, local subclasses, syntax failures, dynamic imports and the separate trash node. Confirm existing placement and cycle tests still exercise each original rule.
- [x] 4.10 Update `boundaries.md` with diagnostics and examples. Run `PYTHONPATH=testing/backend python3 -m unittest discover -s testing/backend/tests -p test_boundaries.py` and any new boundary fixtures.

## 5. Detect duplicated implementations and policy drift

After group 2, the principles owner writes `testing/backend/principles.py`, its focused fixtures and rule documentation. Develop fixtures independently and verify the combined import resolution after group 4.

- [x] 5.1 Enumerate Python files in `backend/` and `testing/backend/` deterministically, including untracked files. Prove missing required roots, unreadable inputs and parse failures cannot yield a clean result.
- [x] 5.2 Collect complete method, function, nested and async bodies. Test the four- and five-statement boundary after excluding a leading docstring and verify historical migrations remain untouched.
- [x] 5.3 Compare position-independent syntax trees using fingerprints plus equality. Test a renamed, reformatted copy, three copies and a move without a surviving copy. Require every duplicate location.
- [x] 5.4 Retain literal values, identifiers and control flow. Confirm short admin hooks, matching numeric limits, similar declarations and a function with a different decision do not trigger the exact-copy rule.
- [x] 5.5 Track public helpers in `tea/common/` by distinct production feature consumers. Test zero, one and two consumers, aliases, qualified references, explicit re-exports, common helper chains and repeated use in one feature.
- [x] 5.6 Verify trash counts independently from core tastings and tests never count as a second consumer. Check all existing shared helpers against actual imports and document resolution limits.
- [x] 5.7 Add focused ownership checks for provider declarations and local GitHub adapter selection. Show a duplicate policy fails while explicit callback bindings, host checks and independent test expectations pass.
- [x] 5.8 Detect multiple sites generating a fresh sharing revision. Verify the model field default, persisting an existing revision and unrelated UUID generation do not trigger the rule.
- [x] 5.9 Document each rule, scope, correction and manual counterpart. Run the new fixture suite twice and compare diagnostic order, fingerprints, paths and unchanged input bytes.

## 6. Bound code complexity

After group 2, the style owner edits only `backend/pyproject.toml`, `testing/backend/style.md`, style fixtures and the style runner if required. Leave the reported implementations untouched until group 10.

- [x] 6.1 Enable `C901` with maximum complexity 10 and `PLR0912` with maximum 12 branches. Confirm existing Ruff selections, Python target, formatting and migration exclusions remain effective.
- [x] 6.2 Generate clean and over-limit complexity fixtures at 10 and 11. Verify the rule, line, measured value and threshold for application, test and harness functions.
- [x] 6.3 Test branch counts of 12 and 13 separately from complexity findings. Confirm each rule's outcome by code when both apply to the same function.
- [x] 6.4 Run the style fixtures with explicit configuration and automatic discovery. Compare file bytes and prove that missing Ruff or an invalid configuration blocks execution.
- [x] 6.5 Reconcile the baseline hits in `definitions`, `forbidden` and `changed_path` with the current report and any additional findings. Document why function length and repeated short declarations require review. Verify no new ignore or suppression was introduced.

## 7. Test configuration and substitution before restructuring

After group 2, add tests only under `testing/backend/tests/` and `backend/tea/features/accounts/tests/`. These tests can proceed alongside the static rules. Preserve the existing deployment fixtures as independent callers.

- [x] 7.1 Build an isolated configuration import fixture using synthetic inputs and a fresh process per job. Verify it reads no developer environment file or real secret and reports only redacted differences.
- [x] 7.2 Capture base middleware, logging, databases and social provider configuration before production import. Assert unchanged nested values afterward for API and migration jobs. Record the current failures.
- [x] 7.3 Assert effective host, debug flags, middleware order, database identity, provider settings, logging and cookie behavior per job. Compare with the recorded baseline and test invalid host and wrong job failure order.
- [x] 7.4 Assert the supported GitHub, Google and Facebook inventory independently of the application list. Cross-check installed providers, credential pairs, permitted login names and named callback routes. Demonstrate that omitting one provider fails.
- [x] 7.5 Exercise each provider with a stubbed successful exchange. Compare the authorization and exchange callback URI on ordinary and synthetic production hosts. Check the same identity after a repeated login.
- [x] 7.6 Exercise local GitHub mode with the flag enabled and disabled on `localhost:8080` and a different host. Load routes under each setting and prove only the existing local case uses the alternate callback.
- [x] 7.7 Test missing credentials, cancellation, invalid state, unsupported providers and invalid return paths. Check the existing redirect or status, unauthenticated failure state and bounded authentication outcome.
- [x] 7.8 Run the new configuration fixtures and accounts suite. Record which tests expose existing findings and which protect existing behavior. Document how to repeat the checks without a live provider.

## 8. Test behavioral contracts and query budgets

After group 2, write tests only in the owning feature test directories and `tea/tests/`. Coordinate shared fixture reads with group 7. Use isolated PostgreSQL and leave all production files unchanged.

- [x] 8.1 Create deterministic tracked fixtures with 1, 5 and 20 groups, multiple picks per group and sparse strengths. Assert setup counts and exclude fixture creation and authentication from query measurements.
- [x] 8.2 Measure a rating-only PATCH using a force-authenticated owner. Assert the same read count at every size, at most four SELECTs including the lock, one rating update and one batched pick read. Record the original counts and confirm failure before remediation.
- [x] 8.3 Compare each successful PATCH body with a fresh GET. Exercise notes, explicit null measurements and edits to multiple groups. Verify all untouched fields, ordering and per-occurrence intensities.
- [x] 8.4 Measure owner and public result loading independently across all three sizes. Assert three reads each on populated fixtures and zero during serialization. Prove a deliberately lazy fixture trips the check.
- [x] 8.5 Check private and public field sets independently of serializer definitions. Cover consent on and off, missing strengths, untracked groups, nullable measurements, archived tea and later wheel edits.
- [x] 8.6 Protect metadata error precedence. Verify foreign malformed requests fail owner lookup before parsing and a later invalid group rolls back earlier group edits, rating, notes and grant state.
- [x] 8.7 Protect save precedence with a parser that fails if called on a replay. Test matching and changed original payloads after archive or trash, malformed changed input, and rollback after a later pick failure.
- [x] 8.8 Protect share precedence with a consent reader that fails if invoked for a stale revision. Cover missing grant, legacy issue, repeated issue, absent DELETE, invalid consent and stale replacement.
- [x] 8.9 Assert exact revision generation and persistence for issue, consent, revoke, trash with and without a grant, and restore. Inject a failure between revocation and save and check the original token and consent survive rollback.
- [x] 8.10 Test concurrent identical saves, issue versus trash and restore versus purge using separate connections. Ensure contention actually occurs with synchronization and bounded waits. Assert allowed final states and close connections.
- [x] 8.11 Run the focused tests alongside existing feature suites. Record measured budgets, control failures, covered scenarios and remaining gaps. Reuse an existing assertion when it already covers the exact case.

## 9. Connect all checks and complete the initial audit

Wait for groups 3–8. The integrator alone updates `testing/backend/verify.py`, its tests, the supplemental inventory, shared guidance and change evidence. This group ends the harness phase.

- [x] 9.1 Register `principles` as a required source stage. Keep all existing required names, CLI options and original reference digests. Check that both command modes invoke every stage once.
- [x] 9.2 Connect both suite identity checks. Register all new tests from groups 2–8 and the integration tests here. Compare their actual IDs and confirm the original mapped set is unchanged.
- [x] 9.3 Exercise clean, missing, repeated, blocked and failing stages using the shared contract. Verify both command modes reject every incomplete result and no source finding can receive a new allowance.
- [x] 9.4 Verify report stability on mixed failures, including safe paths, line numbers and corrections. Check that a synthetic sensitive value never appears and the report directs readers to manual review.
- [x] 9.5 Exercise a deliberately broken example for each principle and a corresponding clean control using isolated fixtures. Record the failing rule or test and the passing counterpart for every scenario in the delta.
- [x] 9.6 Inventory all application and verifier modules including settings, commands, registration, common code, tests and fixtures. Compare the list to filesystem discovery. Record immutable migration and seed assets separately.
- [x] 9.7 Review the inventory against all seven principles. For each area record applicable findings or evidence for no action. Give every confirmed issue a unique ID, owner, caller, reproduction and corrective task.
- [x] 9.8 Run `python3 testing/backend/verify.py` and `python3 testing/backend/verify.py --strict` against unchanged production code. Match observed failures to the register. Require complete execution and passing pre-existing behavior controls.
- [x] 9.9 Review the diff from group 1. Confirm only harness, test, guidance, lint configuration and change evidence paths have changed. Verify untouched product code, specifications, clients, references and empty legacy list.
- [x] 9.10 Record the harness revision, all expected pre-fix failures and detection evidence. Proceed only when the two modes enforce the same checks, every new failure is explained and no original control has regressed. Keep the candidate unmerged.

## 10. Resolve findings in the verifier

After group 9, the verification owner repairs only `testing/backend/` and its fixtures. Production remediation waits for completion of this group.

- [x] 10.1 Extract definition classification from `boundaries.definitions`. Run placement fixtures for local subclasses, aliased bases, decorated functions and nested declarations. Compare finding identities and line numbers.
- [x] 10.2 Separate registry, layer and cross-feature decisions in `boundaries.forbidden`. Compare legal and illegal fixtures with the pre-fix report, including multiple diagnostics on one import and nested cycles.
- [x] 10.3 Separate mapping and list comparisons in `compatibility.changed_path`. Verify the first difference for missing keys, changed types, reordered lists, unequal lengths and nested values. Preserve anonymized API path indexes.
- [x] 10.4 Resolve every remaining verifier finding from group 9. Use one focused test per correction and verify read-only behavior. Keep the original HTTP probe and reference files byte-identical.
- [x] 10.5 Run the harness suite and pinned lint on `testing/backend/`. Reconcile new identities, passing original assertions and the absence of verifier complexity findings. Keep any application-specific failure visible.
- [x] 10.6 Run both full commands and compare against group 9. Confirm only documented production findings remain, the guard fixtures pass and no excluded file, disabled rule or temporary allowance was added. Record the production starting revision.

## 11. Isolate settings and unify provider policy

After group 10, one owner handles `backend/config/` and `backend/tea/features/accounts/` with their tests. Coordinate configuration edits with `harden-production-deployment`. Groups 13 and 14 may proceed independently.

- [x] 11.1 Define one dependency-free provider inventory for settings and preflight. Compare provider order, installed applications, API credential names and secret mounts with group 7. Confirm preflight can import without starting Django.
- [x] 11.2 Use one retry destination for missing credentials, provider failure and ingress classification. Verify the exact redirect and bounded event category while keeping test expectations independent.
- [x] 11.3 Centralize local GitHub adapter selection for login and callback dispatch in accounts. Verify the two-step URI matrix, unchanged callback names and normal Google and Facebook behavior.
- [x] 11.4 Build independent production middleware and logging structures. Run the base-object isolation test and compare effective order, null handler, root logger and Django logger behavior.
- [x] 11.5 Build independent nested database and provider settings for each job. Verify no base mutation, correct credential access and unchanged production flags. Confirm invalid inputs fail before shared settings load.
- [x] 11.6 Exercise development, callback, production and mock entry points in fresh processes. Verify route resolution, social adapter import, login return allowlist, no-store session, role flags, CSRF and logout.
- [x] 11.7 Run accounts, configuration and deployment unit tests. Verify `testing/mock_wsgi.py`, `testing/deployment/application.py` and `deployment/launch.py` still consume their original interfaces. Record the authoritative policy locations and results.

## 12. Separate database job responsibilities

After group 11, the same infrastructure owner edits `backend/config/database.py` and focused configuration modules. Keep deployment commands and environment contracts fixed.

- [x] 12.1 Separate provisioning decisions from command dispatch. Exercise initial and repeated provisioning on disposable storage. Check advisory lock lifetime, expected ownership checks and sanitized failures.
- [x] 12.2 Isolate migration and seed orchestration from table and sequence grants. Confirm the lock covers both commands and transactional grants run after seeding with the migrator identity.
- [x] 12.3 Separate runtime identity, relation and sequence verification. Use independent expected privileges and prove unexpected authority, missing required access and incomplete schemas each block startup.
- [x] 12.4 Keep `python -m config.database` job arguments, `verify_runtime` import, invalid-job behavior and Gunicorn execution unchanged. Exercise success and failure paths with synthetic process inputs.
- [x] 12.5 Exercise a fresh and restored disposable stack with `python3 -B testing/deployment/rehearse.py`. Check readiness, startup order, recovery, normal writes, secret scope and redacted errors. Record the protected interfaces and resolved finding IDs.

## 13. Simplify wheel initialization

After group 10, the wheels owner edits `backend/tea/features/wheels/` and its tests independently of settings and tasting representation work. Keep the seed command, inputs and public call signatures fixed.

- [x] 13.1 Read the original aroma schema once per print expansion. Test the already-expanded return path and verify it performs no additional publication or seed transformation.
- [x] 13.2 Extract conditional translation and color corrections. Check that previously edited user labels and colors survive while matching original values receive the print updates.
- [x] 13.3 Extract branch insertion. Verify both new branches, positions, stable seed identities, colors and bilingual labels against frozen inputs.
- [x] 13.4 Extract recursive order reversal. Compare every affected sibling position with the original snapshot and test the untouched half and edited positions.
- [x] 13.5 Retain the head lock and single atomic publication. Inject a failure during expansion and verify no partial node, head or version survives. Recheck retries and concurrent publication.
- [x] 13.6 Run wheel model, admin, service, snapshot, seed and read tests. Confirm two seed runs retain 170 stable IDs and original snapshots. Check zero live queries for historical readers and document why eligibility and color rules remain distinct.

## 14. Separate observation input from output

After group 10, the tasting owner edits `backend/tea/features/tastings/serializers/` and its tests. Keep the public imports used by sharing and trash stable.

- [x] 14.1 Record the existing field definitions, read and write behavior, component names, help text and request examples. Check the original schema and OPTIONS results alongside the group 8 tests.
- [x] 14.2 Extract only the observation declarations shared by input and output. Verify the shared definition does not import submission validation, application views or services.
- [x] 14.3 Keep pick uniqueness, normalized intensity keys, integer bounds and pinned-leaf validation on submission. Test malformed, duplicate, inner-ring, retired and foreign choices with the original error bodies.
- [x] 14.4 Give observation output its own representation without submission-only validation. Compare tracked and untracked field sets, nulls, omitted intensities, pick order and measurements in owner and public results.
- [x] 14.5 Verify metadata input cannot rewrite picks, strengths, wheel, timestamps, tracking or assignments. Run the existing strict field and serializer suites and confirm error precedence.
- [x] 14.6 Run OpenAPI and HTTP comparisons. Require the original `GroupData`, `ObservationRequest`, `PatchedMetadataRequest` and `SubmissionRequest` schemas, `tea.features.tastings.serializers` exports and unchanged public allowlist. Record the new responsibility boundary.

## 15. Bound result reads without widening locks

After group 14, the tasting owner edits `tastings/queries.py`, `tastings/views.py` and focused tests. Coordinate `sharing/queries.py` with the sharing owner. Use the original transaction and public interfaces.

- [x] 15.1 Extract one related-data loader that accepts an already scoped queryset. Verify it returns the same tasting IDs and preserves upstream predicates for empty, owner, foreign, deleted and token-filtered inputs.
- [x] 15.2 Use the loader for owner detail. Verify the active-owner predicate, tea type, pinned wheel and prefetched picks with three reads and zero serialization queries.
- [x] 15.3 Use the loader for public detail while keeping active token filtering and grant loading in sharing. Check three reads, no serialization queries, consent and identical unavailable responses.
- [x] 15.4 Lock only the owner's active tasting before body parsing. Reload the corrected result after successful writes and serialize inside the transaction. Confirm the lock query does not join tea, wheel or grant rows.
- [x] 15.5 Run the 1-, 5- and 20-group rating probes. Record SELECT, UPDATE and pick-read counts separately. Require a constant maximum of four SELECTs, one update, one batched pick read and equality with a fresh GET.
- [x] 15.6 Exercise a late invalid group, a write failure and a response-construction failure. Verify all earlier changes roll back and foreign access still fails before parsing.
- [x] 15.7 Repeat history, detail, public and direct query tests. Confirm the five-query timeline budget, timezone boundaries, retained pick order and version-specific colors. Document query counts before and after the change.

## 16. Consolidate sharing and trash decisions

After group 15, one owner coordinates `sharing/services.py`, `tastings/services.py`, `tastings/trash/services.py` and their tests. Preserve the direction from trash to sharing and core tastings.

- [x] 16.1 Give fresh revision assignment one owner within sharing. Keep generation independent of saving so the caller can persist deletion and revision together. Check exact generation and write counts.
- [x] 16.2 Route issue and consent through the shared revision rule. Verify legacy issue without a header, reuse of an active grant, stale mutation precedence and unchanged consent on repeated issue.
- [x] 16.3 Route withdrawal and trash through locked revocation. Test missing-grant DELETE without rotation, live withdrawal with rotation and trash with exactly one rotation in both grant states.
- [x] 16.4 Reuse the active tasting lock for trash moves. Restrict restore to the owner's deleted tastings. Confirm wrong-state and cross-owner requests return their previous outcomes and restoration leaves the old URL invalid.
- [x] 16.5 Verify revocation and deletion time persist in the same transaction. Inject a failure before save and check the original deletion state, grant, revision, URL and consent after rollback.
- [x] 16.6 Preserve confirmed purge limits before deduplication and ascending lock order. Exercise duplicates, invalid IDs, 100 and 101 entries, retries, restored rows, unconfirmed rows and other owners.
- [x] 16.7 Repeat issue-versus-issue, issue-versus-trash and restore-versus-purge contention tests. Verify only legal final states, no duplicate grant, no resurrected URL and no unintended cascade.
- [x] 16.8 Run the public allowlist, sharing management, trash and private cache suites. Check signed-in and anonymous responses and no-store errors. Record the distinct lock and revision contracts.

## 17. Resolve the rest of the audit

After groups 12, 13 and 16, reconcile the entire register. The owning feature edits only its own unresolved paths. Serialize changes to `tea/common/`, registration and shared fixtures with the integrator.

- [x] 17.1 Compare the current file inventory with group 9, including newly extracted modules. For every new or unresolved finding, add a focused failing control or a documented review criterion and a separate corrective task before editing.
- [x] 17.2 Resolve remaining collection findings. Check owner-only create, list, retrieve and partial update methods, exact archive filtering, no hidden year loss, inline tea rejection of server fields and live tea corrections across history and shared results.
- [x] 17.3 Resolve remaining common helper findings. Verify two real consumers per public helper, signed cursor scope, owner and filter binding, equal-key ordering, invalid continuations and unchanged page envelopes.
- [x] 17.4 Resolve remaining tasting submission findings. Verify the user row lock, raw compact fingerprint, replay before full validation, active tea locking, pinned wheel validation and atomic observation writes. Confirm 201, 200 and 409 behavior.
- [x] 17.5 Resolve remaining history findings. Compare active owner scope, full filter choices before filtering, distinct IDs, retired labels, inclusive local dates, descending tie breaks, page size and existing query counts.
- [x] 17.6 Resolve remaining application root and admin findings. Test model identity and registration order, migration 0007 callable identity, permissions, superuser inspection, command discovery and startup imports.
- [x] 17.7 Resolve remaining infrastructure findings. Verify readiness with pending migrations or unavailable data, internal probe isolation, redirects, callback failure reporting, CSRF, private cache headers and sanitized logs.
- [x] 17.8 Resolve remaining test and fixture findings without sharing independent expected values with production calculations. Compare original assertions, case order where significant and all protected test identities.
- [x] 17.9 Check each reviewed area against the seven questions. Record why independently evolving limits, distinct public fields and any retained separate workflows are necessary. Require evidence for each no-change disposition.
- [x] 17.10 Rerun the harness and whole-source review. Reopen any unresolved finding, complete its corrective task and repeat until no confirmed issue remains. Check the legacy list is empty and no new exclusion conceals a result.

## 18. Verify the combined backend

After group 17, the integrator checks one combined revision. Limit edits to evidence and reviewed additions to the supplemental inventory. Return any failing implementation to its owning group.

- [x] 18.1 Reconcile all protected and newly added test IDs with the two actual suites. Check the final additive inventory digest and every test relocation against its original assertions. Confirm no skipped, missing or duplicate execution.
- [x] 18.2 Run `PYTHONPATH=testing/backend python3 -m unittest discover -s testing/backend/tests` and both root verifier modes. Record each required stage exactly once, zero findings, identical enforcement and completed cleanup.
- [x] 18.3 Compare the final HTTP case inventory with the original probe. Require all 180 original requests, 23 operations, 112 routes, six reverse results and ten model snapshots. Check additional cases against the Apply base separately.
- [x] 18.4 Compare status, raw bodies, cookies, headers, slash behavior, OPTIONS, OpenAPI and resulting rows. Verify errors, empty successes, malformed inputs and anonymous and cross-owner denial. Record only sanitized difference locations.
- [x] 18.5 Compare migration file hashes, the applied ledger, schema dry run, repeated seeds, installed commands, discovery and admin registrations. Require the original nine migrations and unchanged versioned wheel data.
- [x] 18.6 Run `python3 testing/backend/upgrade.py` on the combined revision. Confirm existing sessions, draft replay, cursors, grants, permissions and model metadata survive the switch and original code reads candidate writes.
- [x] 18.7 Run deployment unit tests and the local `python3 -B testing/deployment/rehearse.py` and `python3 -B testing/deployment/privacy.py` procedures with disposable inputs. Record effective privileges, readiness, ingress, monitoring and recovery. Keep external staging status separate.
- [x] 18.8 Compare the final diff with group 1. Check unchanged references, product specs, deployment contracts, client, Storybook and baselines. Confirm no broad suppressions, stale allowances, new dependency or unrelated work entered the change.

## 19. Confirm original client behavior and close the review

After group 18, use the same backend candidate and the unchanged client from group 1. The integrator owns evidence only. Keep test stacks, browser profiles, ports and output directories isolated.

- [ ] 19.1 Run the mock OAuth stack from the root README with a unique project, fresh database and loopback port. Check readiness and the effective `BASE_URL` and `MOCK_OAUTH=1` before running the browser suite.
- [ ] 19.2 Run `npm run browser` from `frontend/` against that stack. Compare discovered case IDs with the baseline and check sign-in, session changes, draft recovery, inline creation, save retry, history, metadata edits and archive behavior.
- [ ] 19.3 Check the same suite's profile parity, private pagination, consent, anonymous revalidation, revocation, trash, restore and purge results. Require no lost or silently skipped cases. Account for the separate publication run in 19.4.
- [ ] 19.4 Run `publication.spec.js` separately with disposable `browser-admin` credentials and `TEST_ADMIN_PASSWORD`. Compare pinned historical and current wheel outcomes. Reconcile the union of both runs with test discovery.
- [ ] 19.5 Follow `frontend/verification/README.md` using the existing design system and deterministic stories. Inspect History, private review and public review in Storybook on desktop and phone in both languages. Record actual story IDs and outcomes.
- [ ] 19.6 Run `npm run verify:design` and `npm run build` sequentially in `frontend/`. Compare visual evidence with the unchanged references and the original client. Never replace a baseline to pass.
- [ ] 19.7 Verify development, callback and mock reload plus standalone image isolation in disposable copies. Record gateway results and confirm all temporary resources belonging to this review are cleaned up.
- [ ] 19.8 Reconcile each affected specification scenario and each added verification scenario with its revision, test or manual steps, outcome and gap. Compare historical UI discrepancies separately, preserving every existing requirement and expectation.
- [ ] 19.9 Run `openspec validate enforce-backend-design-principles --strict`, `openspec validate --all --strict` and `git diff --check`. Confirm only the planned additive verification delta affects the specification set.
- [ ] 19.10 Review the combined revision and evidence. Require zero open design violations, zero new behavior differences and no missing required check. Record the accepted backend and client SHAs, any pre-existing discrepancies and the verified rollback path.
