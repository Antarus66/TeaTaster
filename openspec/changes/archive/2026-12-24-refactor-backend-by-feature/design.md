# Design

## Context

This document is the entry point for the complete refactor. The [harness proposal](../2026-12-24-establish-backend-architecture/proposal.md) is a separate prerequisite. The [architecture](../../../architecture.md) and [private API guide](../../../../backend/PRIVATE_API.md) define existing contracts. The original source is `4e258406b4abc115227e2259398ab947a5edc74b`.

The original baseline has 38 Django tests, 23 OpenAPI operations, 10 application models and nine numbered migrations. The 17 application specifications contain 396 scenario headings. Recount them at integration. Never treat these totals alone as evidence of parity.

## Goals / Non-Goals

**Goals**

Complete the feature-first modular monolith under `backend/tea/features/`. Retain one installed Django application, its database identity, public contracts and user experience. Require reproducible evidence for every existing behavior.

**Non-goals**

No new business rules, API version, schema migration, frontend edit, dependency upgrade, deployment or release approval. Leave production credentials, live databases and developer volumes untouched.

## Decisions

### 1. Merge sequence for all changes

The table gives the actual change IDs and the order for Apply. The coordinator uses it from the first merge. The implementation tasks in this final change start only at F.

```text
             +--> A Accounts ----+
H --> P -----+--> C Collection --+--> T Tastings --> S Sharing and trash --> F
             +--> W Wheels ------+
```

| ID | Change | Direct prerequisites | Result required for the next merge |
| --- | --- | --- | --- |
| H | [establish-backend-architecture](../2026-12-24-establish-backend-architecture/design.md) | None in this series | Working harness, trusted reference, instructions and known findings |
| P | [prepare-backend-feature-boundaries](../2026-12-24-prepare-backend-feature-boundaries/design.md) | H | Stable routes, owner policy, tea and wheel representations, fixtures and test identity checks |
| A | [refactor-backend-accounts](../2026-12-24-refactor-backend-accounts/design.md) | P | Sign-in, callbacks, session and CSRF checks |
| C | [refactor-backend-collection](../2026-12-24-refactor-backend-collection/design.md) | P | Private pages, archive, inline tea and historical references |
| W | [refactor-backend-wheels](../2026-12-24-refactor-backend-wheels/design.md) | P | Publication, seed, pinned reads and tested snapshot helpers |
| T | [refactor-backend-tastings](../2026-12-24-refactor-backend-tastings/design.md) | A, C, W | Integrated owner reads, saves, retries, corrections and sharing consumers |
| S | [refactor-backend-sharing-and-trash](../2026-12-24-refactor-backend-sharing-and-trash/design.md) | T | Sharing consent, public fields, link invalidation and purge races |
| F | `refactor-backend-by-feature` | S | Model discovery, whole-backend cleanup, strict checks and scenario evidence |

Use the dedicated `refactor/backend-features` work as the source for integration. Preserve the original checkout. Keep implementation commits separate from planning commits. Do not merge to main or publish. Keep these interdependent plans together until the combined review.

One owner controls each change. Workers own pre-merge checks. The coordinator owns all merges, post-merge checks and their checklist entries. Workers leave post-merge items open for the coordinator. Use isolated worker worktrees for simultaneous edits. Start A, C and W from the same passing P commit. Merge one branch at a time. Prefer C, then A, then W. No technical dependency orders these three branches. With fewer slots, queue the remaining work. Only release T after testing all three together.

P owns initial routing and fixture edits. A owns provider settings thereafter. W owns catalog imports in admin, commands, shared fixtures and pending tasting tests. C preserves its serializer import. T owns the old sharing and trash import edits until S starts. F owns the remaining model, admin and configuration edits. Serialize overlapping edits with `harden-production-deployment`. Leave `extend-selected-wheel-segments` and all UI files untouched. Each change can write its own evidence and its own test map. Name the map `testing/backend/test_moves/<change-id>.json`.

### Coordination with the frontend

The separate `enforce-frontend-architecture` plan shares the original API. It creates no dependency for the backend refactor. Use the original client for backend acceptance. Keep the frontend branch and its local skills intact.

- Give the frontend integrator the passing backend commit and its evidence. Require the exact frontend commit for a combined comparison.
- Use an isolated integration branch. Assign one integrator to combine the root agent instructions and OpenSpec configuration with the harness edits. Preserve both scopes and existing UI rules.
- Coordinate shared documentation, Compose and deployment fixtures. Keep frontend sources and web mounts under frontend ownership.
- Repeat the contract checks and gateway journeys on the combined revision. Apply the same original reference to both branches. Never change one client to accommodate a backend discrepancy.
- Record backend-only and combined results separately. Leave combined acceptance pending until both revisions pass. The frontend plan owns its combined tasks.

### Backend contract freeze

Keep every backend contract unchanged throughout this series. This includes additions, removals, renames, relaxed validation and stricter rejection. Compare each candidate directly with `4e258406b4abc115227e2259398ab947a5edc74b`. Never use the preceding merge as the only reference. Never update clients, contracts, snapshots or expected responses to conceal a difference.

The table records the development schema from the original backend. It lists documented response codes and directly referenced components. It does not enumerate every runtime error. Reproduce the full reference from Git during preparation. Compare the complete parsed document, including nested components, examples and security. Ignore only serialization whitespace and mapping order.

| HTTP operation | Operation ID | Documented status | Direct component references |
| --- | --- | --- | --- |
| `POST /api/v1/logout/` | `logout_create` | 204 | No body |
| `GET /api/v1/public/tastings/{token}/` | `public_tastings_retrieve` | 200 | `PublicResult` |
| `GET /api/v1/ready/` | `ready_retrieve` | 200, 503 | `Readiness` |
| `GET /api/v1/session/` | `session_retrieve` | 200 | `Session` |
| `GET /api/v1/tastings/` | `timeline` | 200 | `Timeline` |
| `POST /api/v1/tastings/` | `tastings_create` | 200, 201 | `SubmissionRequest`, `Receipt` |
| `GET /api/v1/tastings/{id}/` | `tastings_retrieve` | 200 | `Result` |
| `PATCH /api/v1/tastings/{id}/` | `tastings_partial_update` | 200 | `PatchedMetadataRequest`, `Result` |
| `POST /api/v1/tastings/{id}/restore/` | `tastings_restore_create` | 204 | No body |
| `GET /api/v1/tastings/{id}/share/` | `tastings_share_retrieve` | 200 | `LinkData` |
| `POST /api/v1/tastings/{id}/share/` | `tastings_share_create` | 200, 409 | `LinkData` |
| `PATCH /api/v1/tastings/{id}/share/` | `tastings_share_partial_update` | 200, 409 | `PatchedConsentRequest`, `LinkData` |
| `DELETE /api/v1/tastings/{id}/share/` | `tastings_share_destroy` | 200, 409 | `LinkData` |
| `POST /api/v1/tastings/{id}/trash/` | `tastings_trash_create` | 204 | No body |
| `GET /api/v1/tea-types/` | `tea_types_list` | 200 | `TypeData` |
| `GET /api/v1/teas/` | `teas_list` | 200, 400 | `TeaPage`, `InvalidCursor` |
| `POST /api/v1/teas/` | `teas_create` | 201 | `TeaFieldsRequest`, `TeaFields` |
| `GET /api/v1/teas/{id}/` | `teas_retrieve` | 200 | `TeaUpdate` |
| `PATCH /api/v1/teas/{id}/` | `teas_partial_update` | 200 | `PatchedTeaUpdateRequest`, `TeaUpdate` |
| `GET /api/v1/trash/` | `trash_retrieve` | 200, 400 | `TrashPage`, `InvalidCursor` |
| `POST /api/v1/trash/empty/` | `trash_empty_create` | 204, 400 | `ConfirmationRequest` |
| `GET /api/v1/wheels/{id}/` | `wheels_retrieve` | 200 | `Wheel` |
| `GET /api/v1/wheels/current/` | `wheels_current_retrieve` | 200 | `Wheel` |

Require the following checks before each merge and again on its combined revision. Apply them to every refactor branch, including preparation. Use the same tests and expectations for both revisions.

1. Compare named routes, converters, reverse resolution, slash redirects, methods and content negotiation. Check readiness at the gateway and inside the stack. Include OAuth, admin and documentation routes outside the generated operation list.
2. Run the same requests against isolated copies of the original and candidate with identical synthetic data and settings. Compare status codes, response bodies, content types and relevant headers. Exercise all 23 operations. Test guest and owner access, foreign records, invalid input and unsupported methods.
3. Preserve field names, types, enum values, optionality, null versus omission, error keys, messages, defaults, ordering and side effects. Include HEAD and OPTIONS where available. Pin the original view name and description if class renames affect OPTIONS.
4. Check cookie flags, CSRF, redirects, authorization, cache variation, no-store, private errors, share privacy and revision conflicts. Check cursor continuity, old draft retries, idempotency, concurrency and rollback.
5. Freeze time and identifiers where practical. For generated values, compare formats, referential equality, lifetime and reuse across requests. Never mask entire fields or error bodies. Protect tokens and credentials in reports.
6. Keep application labels, tables, recorded migrations, settings inputs, gateway routes and management command contracts unchanged. Check startup consumers and the unmodified browser client. Move internal Python imports with their in-repository callers.
7. Block integration on any contract difference, absent comparison or changed reference. Save the smallest sanitized reproduction. Fix the implementation before retrying. Record any pre-existing specification conflict separately. Resolve intended contract changes outside this series through a separate decision.

### 2. Conditions for every merge

1. Record the base commit, paths, branch, dependency results and worker commit. Allocate separate projects, ports, databases and output paths. Serialize fixed listeners.
2. Run focused tests and `python3 testing/backend/verify.py` from the repository root. Check the original API, migrations and all mapped tests. Inspect strict findings on the changed paths.
3. Keep Python 3.12 and the harness Ruff rules. Use the 88-character limit, explicit imports and descriptive role names. Fix new findings in their owning branch. Preserve public schema identifiers when internal names change.
4. Give each worker its own test relocation file. Workers report resolved allowances. Only the integrator removes obsolete entries from `testing/backend/reference/legacy.json` during integration. Never add, replace or regenerate allowances.
5. Check every incoming diff against its assigned paths. Resolve overlaps with the owner before merging. Repeat the harness and affected consumer tests after each merge. Run the combined A, C and W journeys before T.
6. Record results in each change's `verification.md` during Apply. Include revision, commands, passed and failed checks, skips, remaining findings and unresolved evidence. Preserve the last passing revision.

A changed file with a formatting allowance must meet the formatter once its content changes. Keep unrelated legacy findings visible. Treat removed findings as obsolete records for the integrator. Never loosen the style or boundary rules to accept a move.

### 3. Complete registration in one unit

One owner moves all models after the consumers stabilize. This avoids simultaneous edits to `tea.models`, cyclic imports and duplicate registration. Keep the public model names and the `tea` label. Use lazy relations for cross-feature links. Preserve table names, defaults, validators, constraints, indexes, related names, deletion behavior and ordering.

| Destination under `backend/tea/features/` | Models | Admin behavior |
| --- | --- | --- |
| `accounts/models.py` | Identity | Stable association to the Django user |
| `collection/models.py` | Tea, TeaType | Type management, owner read-only, no tea creation or deletion in admin |
| `wheels/models.py` | CatalogNode, WheelVersion, Head | Existing editable catalog and read-only version inspection |
| `tastings/models.py` | Tasting, ObservationGroup, Pick | Read-only inspection for privileged administrators |
| `sharing/models.py` | ShareLink | No new public fields or admin exposure |

Keep `tea/models.py` as an explicit discovery and compatibility module. Preserve `tea.models.share_token` for migration 0007. Re-export the same callable used by the model. Check import identity and the migration dry run. Never edit the original migrations. Retain the 0008 to 0009 grant cleanup test. Preserve `tea.site.TeaAdminConfig`, `tea.site.TeaAdmin` and the configured social adapter.

Move remaining registration classes to feature admin modules. Import them once from `tea/admin.py`. Keep any shared read-only admin behavior in a narrow common base. Preserve admin paths and the paper template. Use direct feature imports for internal dependencies. Do not import the discovery module from feature model definitions.

### 4. Audit the entire backend

| Area | Final disposition |
| --- | --- |
| `config/` | Project routing, readiness, settings, database roles, deployment, ingress, private cache, production, redaction, probe, WSGI and ASGI remain infrastructure. |
| `tea/` | Keep package initialization, apps, model discovery, admin registration, site and URL composition at the root. Keep commands, seed assets and migrations in their original directories. |
| `tea/features/` | Accounts, collection, wheels, tastings with nested trash, and sharing own their public interfaces and tests. |
| `tea/common/` | Share only technical code with actual consumers. Keep the package independent of features and the model registry. |
| `tea/tests/` | Keep cross-feature tests and fixtures. Retain all original assertions through explicit test mapping. |
| Other backend files | Check `manage.py`, packaging, Docker context, templates, dependencies, API guide, agent guidance and Python policy. Preserve unaffected files byte for byte. |

Use views for HTTP, serializers for representations, services for transactional workflows and queries for complex reads. Keep validators, types, adapters and exceptions local when needed. Use the ORM for simple operations. Split large modules into packages by responsibility. Do not add unused layers. Remove old modules, import aliases, stale patch paths and new dependency cycles. Preserve the historical callable explicitly.

Resolve all remaining source findings, including infrastructure and tests. Keep generated migration history outside formatting. Empty the legacy list after a clean independent strict run. Make default and explicit strict runs reject every finding. Reject attempts to revive allowances. Keep the original API, migration, test and scenario references. Retain harness tests of historical transition behavior in isolated fixtures.

### 5. Prove behavior on fresh and populated installations

Use two isolated installations with identical synthetic settings. On one, run migrations and seeding from scratch. On the other, create data with the original code. Start the new backend against a copy of that populated database. Require zero new migrations and no manual intervention.

Compare accounts, roles, active and archived teas, multiple wheel revisions, tracked and untracked results, trash and grants with both consent states. Compare stable IDs, relationship counts, permissions, content types and the migration ledger. Test an old session, cursor, draft replay and link across the switch with matching synthetic keys. Keep secret values out of the report. Exercise writes on the copy. Reopen a copy with the original code to prove compatibility.

Compare methods, reverse names, operation IDs, schema components, required fields, responses, errors, cookies, CSRF, caching and permissions. Include anonymous and cross-owner denial. Keep concurrency tests on PostgreSQL. Recheck query counts and rollback. Preserve all original assertions even when new tests increase the total.

### 6. Account for all specifications

Use the harness inventory to produce `coverage.md` beside this plan during Apply. Key each row by capability, requirement and scenario. Link each row to its test or manual procedure, revision, result and evidence. Record failures, skips, blocked checks and missing evidence separately. A file name or passing suite alone cannot prove every scenario.

| Application specifications | Evidence to collect |
| --- | --- |
| `application-platform`, `account-access` | Django, callbacks, role checks, readiness, reload, deployment isolation, private caching, headers and API documentation |
| `tea-collection`, `wheel-catalog` | Owner and admin cases, archival, publication races, frozen seed data and historical reads |
| `tasting-storage`, `tasting-history`, `tasting-sharing` | PostgreSQL transactions, all private and public flows, filters, edits, retries, purge, consent and revocation |
| `tasting-drafts`, `infusion-selection`, `tasting-wheel`, `tasting-profiles` | Browser storage, offline recovery, matrix, intensity, saved wheel and profile parity |
| `aroma-tasting-layout`, `frontend-compatibility` | Guest and member navigation, responsive layouts, keyboard use and both languages |
| `atomic-components`, `component-catalog`, `design-tokens`, `design-system-verification` | Token generation checks, component tests, Storybook, accessibility and all 19 reference boards |

Reconcile all 396 original rows with the current inventory. Include subsequent requirements and applicable active deltas separately. Check the harness scenarios in their own section. Preserve the original reference even if current totals differ. Do not claim complete parity while any applicable scenario lacks passing evidence.

### 7. Run independent checks on the same candidate

- Run the full backend command in both modes. Run deployment unit tests with `python3 -B -m unittest discover -s testing/deployment` from the root with the backend import path available.
- Follow the [frontend verification guide](../../../../frontend/verification/README.md) with Node 24, locked dependencies and Playwright Chromium. Run `npm run verify:design` and `npm run build` sequentially in `frontend/`. Use `npm run storybook` for interactive review. Check live, history and public review stories in both languages on desktop and phone.
- Run every [browser journey](../../../../frontend/browser) through the isolated test Compose stack. Set `BASE_URL` and `MOCK_OAUTH=1`. Run publication on a separate fresh project with `browser-admin` and a temporary `TEST_ADMIN_PASSWORD`. Reconcile the union with test discovery. Never let a skipped publication count as a pass.
- Test base, development, legacy GitHub and mock overrides independently. Check reload and pending migration readiness in a disposable copy. Preserve the developer's fixed ports.
- Run `python3 -B testing/deployment/rehearse.py` and `python3 -B testing/deployment/privacy.py` separately. Use the [deployment runbook](../../../../deployment/README.md) for local controls. Do not use real providers, staff systems or production credentials. Report external staging gaps to the deployment owner.
- Run `openspec validate --all --strict`. Its result covers documents only. Preserve expected visual and contract references. Reproduce unexplained differences on the original revision before attributing them to the refactor.

## Risks / Trade-offs

- An automatic merge can retain a stale import. Rebuild the application from the combined revision before acceptance.
- A successful schema comparison can miss changed authorization or response details. Require negative and concurrent behavior tests.
- A test fixture can change another suite's data. Isolate administration, destructive actions and deployment rehearsals.
- A fresh database can hide a broken upgrade. Require both database paths and a return to the original code.

## Migration Plan

Keep a passing revision after each merge. On failure, stop dependent merges. Return the failing change to its owner. Revert only the affected integration commits in reverse dependency order if necessary. Repeat the affected checks before continuing. Preserve unrelated work and every reference. No data migration, production restoration or deployment belongs to this plan.
