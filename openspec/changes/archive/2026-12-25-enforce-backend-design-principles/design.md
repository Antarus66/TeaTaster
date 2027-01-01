# Design

## Context

See the [proposal](proposal.md), [verification delta](specs/backend-architecture-verification/spec.md) and [current architecture](../../../architecture.md#backend-architecture). The feature split is already present in `e902b865a32f632d0c814690b4bd64e5d701575f`. Preserve the single Django application, feature ownership, import paths used by external callers and one migration history.

The following observations describe the planning revision. Repeat them at Apply start and record the actual base commit.

| Evidence | Observed result |
| --- | --- |
| [Verifier](../../../../testing/backend/verify.py), normal and strict | Both passed with the pinned Ruff version, 47 harness tests and 102 Django tests. Eight deployment unit tests also passed separately. |
| [Compatibility comparison](../../../../testing/backend/compatibility.py) | 38 original Django test IDs are protected after relocation. The test comparator accepted a simulated report missing all 64 later additions. The harness checks a positive count and success text. |
| [HTTP](../../../../testing/backend/http_contract.py) and [upgrade](../../../../testing/backend/upgrade.py) | 180 requests, 23 operations, 112 routes and ten model snapshots matched. Populated data survived forward and backward reads. |
| [Boundary policy](../../../../testing/backend/boundaries.py) | Synthetic imports from queries into services, validators into DRF, accounts into collection and sharing into a private tasting helper escaped detection. |
| Complexity and duplication | Ruff at complexity 10 flagged three verifier functions and no application function. No two executable function bodies with five or more top-level statements matched exactly. Repeated decisions still need review. |
| [Rating correction](../../../../backend/tea/features/tastings/views.py) | For 1, 5 and 20 groups, PATCH used 9, 13 and 28 statements including transaction control. GET used 3 each time. Responses matched on both the original and current code. |
| [Production settings](../../../../backend/config/production.py) | Importing the API job with synthetic inputs changed the base middleware, logging, databases and social provider objects in memory. |

## Goals / Non-Goals

**Goals**

Make repeatable design failures visible through the existing root command. Preserve tests added since the original reference. Resolve all confirmed findings across the backend and its verification tools. Keep every covered request, persisted value and client workflow compatible.

**Non-goals**

No business rule, endpoint, data migration, framework upgrade, new runtime dependency, client edit, visual change or production rollout. No compulsory repositories, plugin framework or new interface for a single hypothetical implementation.

## Decisions

### 1. Establish enforcement before remediation

Use one change because the tests, newly detected failures and corrective work need one acceptance decision. A separate rollout of failing checks would leave the shared branch unusable. Work on an isolated candidate. Keep every existing check active.

| Phase | Exclusive writes | Exit evidence |
| --- | --- | --- |
| Baseline | Change evidence only | Reproducible current results, protected IDs, external callers and contract inventory |
| Harness | `testing/backend/`, `backend/pyproject.toml`, backend guidance, feature and integration **tests only** | Mandatory rules wired in both modes, clean and failing fixtures, pre-fix results for real code and full review inventory |
| Remediation | Verifier first, then the production owners below | Focused tests and before/after evidence for each finding |
| Integration | One owner for combined evidence and final documentation | Both modes clean, zero unresolved findings, original references intact, scenario and client comparisons complete |

The harness phase ends when the new checks **demonstrate detection** on unchanged production code. A new test can legitimately fail against the untouched baseline. Record the exact rule, path or test, reproduction and owner. Keep its nonzero exit. Never mark it expected, skip it, add an allowance or merge this state. A blocked tool, an unexplained difference or a failure of a previously passing test must be investigated before proceeding. While fixing known failures, compare each full report with that record and require the affected failures to disappear without introducing others.

During Apply keep a concise `verification.md` alongside this plan. Give each finding an ID, principle, file and symbol, caller, specific decision or failure, evidence, owner, corrective task and retest. Record all reviewed areas including those with no actionable issue. Add a task for each newly confirmed issue before its fix. The record explains results and never controls verifier success.

### 2. Extend the existing checks

Keep [Stage and Finding](../../../../testing/backend/contracts.py), the existing command and its deterministic, repository-relative report. Reuse the current AST import resolver and pinned Ruff. A second CLI or external quality service would duplicate execution and failure handling.

| Principle | Required automatic evidence | Review question |
| --- | --- | --- |
| Single responsibility | Layer rules for transport, reads, writes and snapshot access. Test independent configuration jobs. | Which independently changing decisions are mixed here? |
| Open/closed | Compare supported providers, configured credentials, callbacks and route resolution against a separately asserted expected set. | Can a supported configuration change in one place without editing unrelated workflows? |
| Liskov substitution | Run the same provider contract and verifier stage contract with each applicable implementation, including failures. | Does a replacement demand stronger inputs or drop an output, error or side effect? |
| Interface segregation | Reject private cross-feature imports and submission-only dependencies in result serialization. Test exact reader and writer fields. | Does the caller receive unused permissions, fields or validation behavior? |
| Dependency inversion | Verify allowed feature directions, protected layers and the absence of transport imports in business logic. Test deferred parsing with callables. | Does orchestration depend on a request object or concrete transport unnecessarily? |
| DRY | Check substantial duplicate bodies, single policy owners, shared consumer counts and provider consistency. | Would these callers always need the same change for the same reason? |
| KISS | Bound complexity and branches. Enforce stable query budgets. | Can the implementation lose a layer, flag or repeated traversal without changing a contract? |

Use the existing `boundaries` stage for dependency and role checks. Extend `lint` and add a required `principles` source stage for duplicate bodies, shared use and single-owner rules. Exercise behavior in the existing Django and harness suites. Route tests for pure configuration through isolated processes. Register the new source stage in the required stage inventory and test result aggregation without widening the legacy policy. Emit a short pointer to the manual review in the report. Automated success covers only the checks actually run.

**Limits and scope**

- Use Ruff `C901` with maximum 10 and `PLR0912` with maximum 12 branches in both `backend/` and `testing/backend/`, including tests. These proposed limits catch three existing problems without forcing splits of cohesive functions. Keep the existing migration exclusion and all other style rules. Review long functions by responsibility. Arbitrary file length thresholds would reward fragmenting clear SQL and schema declarations.
- Compare complete synchronous and asynchronous function or method bodies with at least five top-level statements after removing the leading docstring. Use exact Python syntax trees without positions, enclosing names or formatting. Retain identifiers, literals, order and control flow. Index by fingerprint, check equality and report all locations. Exclude historical migrations. Include tests and verifier code. This deliberately narrow rule avoids treating similar field declarations, examples and one-line permission hooks as copies. Inspect shorter and structurally different duplicate policies manually.
- Inspect untracked files too. A missing required source tree, unreadable file or invalid syntax must fail or block the run with a useful location. Keep findings stable across whitespace and line movement where syntax is the basis. Never emit raw source, request bodies, secrets, tokens or local absolute paths.
- Require two distinct production feature consumers for reusable public helpers in `tea/common/`. Count nested trash separately. Resolve aliases, module-qualified uses and explicit re-exports to the helper. Count common-to-common uses through their actual feature callers once. Tests, repeated imports from one feature and internal support names do not establish reuse. Cover explicit imports in fixtures and review dynamic framework registration separately.
- Check known policy ownership by symbol and role. Detect duplicate provider inventories, repeated local GitHub adapter selection and multiple sites assigning a new sharing revision. Keep model defaults and test expectations independent. Avoid a general ban on repeated strings, values or every call to the UUID generator.

### 3. Enforce actual interfaces

Use this direct production dependency table. Broader transitive access would permit new coupling. Automatically deriving permissions from the current imports would accept accidental new dependencies.

| Caller under `tea/features/` | Permitted cross-feature dependencies |
| --- | --- |
| Accounts, collection, wheels | None |
| Tastings core | Collection tea model and representation. Wheel version, snapshot readers and representation. |
| Sharing | Tasting model, authorized read helpers, lock operation and observation output. Collection tea and wheel version models only for explicit public representations. |
| Tastings/trash | Tasting model, active owner scope, lock operation and summary. Sharing's locked revocation operation. |

The two model imports in sharing are intentional direct dependencies visible in [the public serializers](../../../../backend/tea/features/sharing/serializers.py). The architecture overview omits them. Document these narrow interfaces and preserve the public allowlist. Avoid adding forwarding wrappers solely to match a simplified diagram.

Resolve absolute, relative, local, aliased and package imports. Check symbols as well as modules for private cross-feature access. Report a rule even for an acyclic violation. Retain cycle detection, root discovery, dynamic import diagnostics, placement rules and valid test imports. A new independent feature can exist without cross-feature access. Require an explicit policy and fixtures before adding an edge.

Keep requests, responses, routing and DRF out of models, services, queries, domain validators and pure snapshots. Reject queries importing services, direct mutation calls on known ORM querysets in query modules, and database access from snapshot readers. Distinguish ordinary dictionary updates from ORM writes. Preserve supported model validation, direct ORM use for simple DRF operations, provider adapters and admin transactions. Keep the `tea.models` registry for discovery, historical imports and existing external probes. Review lazy relations, URL strings, settings and decorators with runtime tests.

### 4. Protect the regression evidence

Keep the original `4e258406b4abc115227e2259398ab947a5edc74b` references, digests and relocation maps. Add an independently reviewed supplemental inventory under `testing/backend/` for the other 64 Django IDs, the 47 harness IDs and new tests. Capture the actual Apply baseline before any edit. Reconcile intervening additions. Require disjoint suites, stable names relative to each discovery root and a unique one-to-one relocation per moved ID. Never regenerate expected identities from the candidate during verification.

Use the actual test runner's started IDs and outcomes for both suites. Preserve normal test discovery. Record count disagreements, duplicates, skips, failures, errors and unexpected successes. Detect a missing or malformed inventory and protect its baseline membership with an independently reviewed digest. Accept additional passing tests and require their registration before acceptance. Review migrations of tests against their original assertions. A count floor alone accepts unrelated replacements. A checked-in list alone cannot detect weakened assertions.

Keep the unchanged [HTTP probe](../../../../testing/backend/http_probe.py) as a control. Compare the candidate with the frozen application and the exact Apply base for any additional cases. Use separate synthetic fixtures, fixed clock and entropy, one Python hash order, and disposable PostgreSQL databases. Cover all original request cases, headers, cookies, errors, route reversals, OPTIONS names, redirects, schema examples and the resulting rows. A reduced comparison run on both sides could hide a regression. Preserve the existing coverage checks and compare the probe and case inventory with the starting revision.

### 5. Correct the verifier and production findings

**Verifier.** After activating the checks, simplify `definitions` and `forbidden` in [boundaries.py](../../../../testing/backend/boundaries.py) by separating classification and policy decisions. Separate mapping and sequence comparison in `changed_path` in [compatibility.py](../../../../testing/backend/compatibility.py). Preserve the first difference, mapping order independence, list order, type distinctions and anonymized schema paths. Keep tightly coupled test sequences in order.

**Infrastructure and accounts.** Give the provider names and retry destination one dependency-free configuration owner available to preflight and Django. Keep explicit provider imports and one accounts decision for selecting the local GitHub adapter. Preserve import-time route assembly, request-time host checks, callback names, the exact three return destinations and the existing retry response. Test both steps with stubbed providers, including the production host and the localhost exception. Preserve the mock WSGI fixture and deployment caller.

Construct job-specific settings without mutating nested base objects. Copy or rebuild only the four affected structures. Keep host and job validation before shared settings, credential sources, middleware order and redacted diagnostics. Retain the `config.database` module entry point and `verify_runtime` import used by deployment. Separate role provisioning, migration grants, effective privilege checks and process dispatch into focused functions or modules. Preserve advisory lock lifetime, transaction boundaries, startup order and error handling. Independently test applied grants against expected effective privileges. Reusing the grant operation itself as its verifier could mask a mistake.

**Wheel catalog.** In [seeding.py](../../../../backend/tea/features/wheels/seeding.py) read the original schema once per print expansion. Separate conditional color and label updates, new branch insertion and recursive position reversal. Keep the existing head lock, seed sentinel, historical ordering, user edits, stable IDs and single publication within the transaction. Preserve the two snapshot readers' separate eligibility and color rules. Share traversal only if tests prove identical ordering and inheritance.

**Tasting inputs and results.** Share just the observation field definitions needed for schema parity. Give submission its validators and give the output its own representation without inheriting submission validation. Preserve the exported serializer names, `GroupData`, request/response component split, metadata restrictions, unchanged error shapes, raw fingerprint and existing callback order. Keep explicit, independent private and public field lists. Deriving public output by subtracting private fields would expose future additions by default.

**Result loading.** Extract the tea/type, pinned wheel and groups/picks loading operation on a caller-supplied scoped queryset in `tastings/queries.py`. Keep owner and token predicates with their respective callers. Sharing alone adds the grant relation. Retain a separate narrow lock query. Within the correction transaction, lock only the owner's active tasting row, validate, write, then reload the saved result through owner detail loading before serialization. Prefetching groups before the update risks stale data. Joining related tables into the locking query could widen the lock.

| Measurement on synthetic PostgreSQL fixtures | Acceptance |
| --- | --- |
| Owner and public detail, separately | Three reads each on existing populated fixtures, zero additional reads on serialization |
| Rating-only PATCH with 1, 5 and 20 groups | Same read count for all sizes, at most four SELECTs including the tasting row lock, one rating update and one batched pick read within the read budget |
| Group edits | Only requested measurements change. Count read queries separately from necessary group writes. Test a late failure and fresh output. |
| History and private pages | Preserve existing five-query history tests, collection and trash pagination budgets, ordering and cursor behavior |

Use a force-authenticated API client to isolate the rating workflow. Keep separate session and CSRF tests. Count actual SELECTs, including the locking read. Exclude BEGIN, COMMIT and test savepoints from read budgets. Compare output to a fresh GET and to the original behavior. Exercise the same probe with a deliberately lazy loader to prove detection.

**Sharing and trash.** Give creation of a new revision one owner inside sharing. Keep persistence explicit so a trash write can store the revision and deletion time together. Reuse the active tasting lock for active moves. Restore still locks only the owner's deleted tasting. Keep missing grant DELETE idempotent, rotation exactly once on trash even without a grant, restore private and purge bounded. A universal mutation helper would obscure those differences. Retain stale revision checks before consent parsing and keep rollback inside the caller's transaction.

**Remaining areas.** Audit every application, configuration, command, test and harness module, including the directories without early findings. Check model and admin registration, permissions, cache middleware, pagination, collection, timeline filters and the save protocol. An ORM-backed generic view can be the simplest correct implementation. Keep the distinct 100-item page and purge rules, 20-item history page and 20-infusion limit independently testable. Preserve intentionally independent test oracles. Resolve new findings with the smallest local change that passes a regression test.

### 6. Coordinate the work

The integrator owns `verify.py`, stage contracts, supplemental test IDs, common guidance and final evidence. Boundary fixtures, duplicate detection and test retention can be prepared independently against those interfaces. Serialize verifier edits by file. No production edit starts until the checks, behavior tests and review register are in place and the verifier's own findings are fixed.

After that point, infrastructure/accounts, wheel seeding and tasting representation work have disjoint production paths. Publish the scoped tasting loader and output interface before switching sharing. Serialize sharing and trash writes with tasting lock changes. The owners of collection and common helpers coordinate any edit consumed by tastings. Each feature owner supplies tests and evidence. The integrator registers new test IDs, reconciles remaining findings and reruns the combined checks. Keep finding IDs and evidence local to this change. Preserve explicit backend review instructions after archive.

Coordinate [production hardening](../2027-01-01-harden-production-deployment/proposal.md) for shared configuration and deployment fixtures. Preserve its pending staging checks. Leave root workflow guidance, Compose mounts, renderer files and browser expectations to their existing owners. Use the original client on this candidate. If the frontend change is combined later, record its exact commit and compare both clients with the same backend candidate. Do not require another active change to land first.

## Risks / Trade-offs

- **Green automation can miss design drift.** Pair each rule with positive and negative controls. Record an explicit review of all seven principles and each distinct consumer.
- **Protection can become self-referential.** Compare original assertions, case identities, reference digests and observed behavior independently. Keep the review record separate from execution.
- **Query changes can alter concurrency or output order.** Test PostgreSQL races, ordering, rollback, access denial and consent, including multiple picks in the same group.
- **Unrelated specification discrepancies can be mistaken for regressions.** Reproduce the [previously reported UI differences](../2026-12-24-refactor-backend-by-feature/verification.md) on the recorded base where applicable. Keep them separate from newly introduced failures. Never change expectations to hide a difference.
- **Automated rules can misclassify legitimate code.** Correct an inaccurate rule with both counterexamples and rerun the full scan. Document the owner, scope, reason, evidence and removal condition for any existing compatibility exception. Keep every confirmed violation blocking.

## Migration Plan

1. Record baseline evidence, build all checks and demonstrate detection on unchanged production sources. Preserve all product specs and their scenarios byte for byte.
2. Resolve verifier findings, then remediate isolated production areas in the order above. Run focused tests and the full verifier after each unit. Keep intermediate failing commits off shared integration branches.
3. Compare fresh installations and populated copies in both directions. Run deployment rehearsals, the unchanged browser journeys, design checks and strict OpenSpec validation. Record actual scenario evidence separately from the heading inventory.
4. Accept only the combined revision with zero automated findings, zero open design violations and complete required comparisons. If a change breaks parity, stop dependent integration, revert the affected unit and dependent edits in reverse order, then repeat the checks. No schema change, data repair or production deployment is needed.
