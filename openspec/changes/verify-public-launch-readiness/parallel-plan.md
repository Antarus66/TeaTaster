# Free launch · parallel implementation plan

**Planning only.** The owner approved nine changes and chose A · One page, revision 1. No implementation, release or spending approval follows from this plan.

Start with the [154-item scope matrix](coverage.md). Use [dispatch.json](dispatch.json) for exact tasks, prerequisites, exclusive resources and exit criteria. Use the current task files for completion status. The specification deltas cover behavior. The proprietary notice change covers documents only.

## Changes and workers

ID | Proposal | Work | Technical decisions | First dependencies
--- | --- | --- | --- | ---
1 | [Application identity](../archive/2026-12-27-centralize-application-identity/proposal.md) | [7 tasks](../archive/2026-12-27-centralize-application-identity/tasks.md) | [Design](../archive/2026-12-27-centralize-application-identity/design.md) | None
2 | [Source ownership](../archive/2027-01-01-protect-proprietary-source-code/proposal.md) | [5 tasks](../archive/2027-01-01-protect-proprietary-source-code/tasks.md) | [Design](../archive/2027-01-01-protect-proprietary-source-code/design.md) | None
3 | [Public legal information](../archive/2026-12-28-publish-legal-information/proposal.md) | [16 tasks](../archive/2026-12-28-publish-legal-information/tasks.md) | [Design](../archive/2026-12-28-publish-legal-information/design.md) | 1, 2, 6 policy, integrated Czech support
4 | [Terms acceptance](../archive/2026-12-28-implement-legal-document-acceptance/proposal.md) | [16 tasks](../archive/2026-12-28-implement-legal-document-acceptance/tasks.md) | [Design](../archive/2026-12-28-implement-legal-document-acceptance/design.md) | 3 documents, 8 provider proof, 6 recovery
5 | [One account page](../archive/2026-12-28-implement-account-data-management/proposal.md) | [23 tasks](../archive/2026-12-28-implement-account-data-management/tasks.md) | [Design](../archive/2026-12-28-implement-account-data-management/design.md) | 3 for layout. Add 4, 6 and 7 for live operations
6 | [Fixed data retention](../archive/2026-12-27-implement-data-retention/proposal.md) | [13 tasks](../archive/2026-12-27-implement-data-retention/tasks.md) | [Design](../archive/2026-12-27-implement-data-retention/design.md) | None for policy and fixtures
7 | [Shared link protection](../archive/2026-12-28-complete-sharing-privacy/proposal.md) | [12 tasks](../archive/2026-12-28-complete-sharing-privacy/tasks.md) | [Design](../archive/2026-12-28-complete-sharing-privacy/design.md) | None for edge checks
8 | [Production sign-in](../complete-production-authentication/proposal.md) | [11 tasks](../complete-production-authentication/tasks.md) | [Design](../complete-production-authentication/design.md) | None for provider preflight
9 | [Launch readiness](../verify-public-launch-readiness/proposal.md) | [19 tasks](../verify-public-launch-readiness/tasks.md) | [Design](../verify-public-launch-readiness/design.md) | None for fixtures. All local outcomes before live decision

A worker owns one change at a time. A checkpoint below covers part of that worker’s existing tasks. A checkpoint can release a tested interface before related integration work finishes. The coordinator alone merges reviewed checkpoints. Never dispatch two workers on the same change.

## Prepare a safe base

1. Recheck the root, Git status including untracked files, worktrees, actual HEAD, active plans and strict baseline. Read each selected change and its Apply instructions. The planning checkout was `/Users/Andrii/Code/Pet/tea-taster` at `e1c6671` with unrelated local edits. Do not copy the checkout wholesale.
2. Verify the integrated Czech and v2 migrations against the actual base. The API review used `d48bb5f`. Preserve the original UI selection and its source revision.
3. In a separate integration worktree transfer only the nine approved plans and the three selected prototype sources after reviewing their exact contents. Preserve the original index. Exclude credentials, environment files, generated previews, unrelated edits and external proposals from the transfer. Recheck dependencies against the actual integration base.
4. Allocate one clean worktree per active worker from the last verified integration revision. Use unique Compose projects, ports, databases, browser sessions and build outputs. Follow [parallel Apply](../../../.agents/skills/openspec-parallel-apply/SKILL.md) and [repository instructions](../../../AGENTS.md). Use Node 24 for the frontend.
5. For each completed checkpoint capture change, task IDs, base, result revision, touched paths, contracts, checks, skips and blocker. Integrate serially after review. Stop dependents on a failed contract. Continue independent work.

## Scheduling

Six changes have independent starting points. With three available workers, start **identity**, **policy** and **providers**. Run **rights**, **recovery**, **delivery** and **release-tests** as capacity permits. Use the actual slot count. Do not wait for an entire row to finish if another stage is ready.

The following order is one valid example. Use the prerequisite graph for rescheduling. The coordinator handles the final design comparison, integration and release decision. A worker can hand back an incomplete change after the assigned checkpoint. Keep the remaining tasks open.

Step | Eligible assignments in this example
--- | ---
1 | `identity` · `policy` · `providers`
2 | `rights` · `recovery` · `delivery`
3 | `documents` · `expiry` · `release-tests`
4 | `account-layout` · `withdrawal`
5 | `agreement` · `reporting-decision`
6 | `document-comparison`
7 | `account-actions`
8 | `provider-integration` · `retention-check` · `catalog-cleanup`
9 | `documents-close` · `agreement-close` · `recovery-drill`
10 | `integrate`
11 | `live-providers`
12 | `live-decision`

A missing reporting determination holds the live decision. Do not delay unrelated local work. An authorization gap for real providers holds only the affected live checks. No plan, simulation or local result authorizes a live deployment.

## Dispatch and handoff rules

- Select a stage only when its required stage results are integrated and verified. Reserve the listed locks and check for additional overlaps on the actual revision. Keep a single writer per shared resource. Run independent tests in isolated environments.
- Run the sibling Apply skill for the exact change. Limit the worker to assigned checkboxes. Keep archive, synchronization, shared prototype review, merging and release authorization with the coordinator. Do not delegate work to another worker.
- Provide the worker with its absolute path, branch, revision, change ID, exact task list, owned paths, reserved resources, accepted predecessor evidence, local commands and expected results. Return a scoped diff, verification evidence and open decisions. Recheck ownership before every handoff.
- A coordinator may release tested partial contracts for the next checkpoint. Never mark the whole change complete on that basis. If the tool can dispatch only complete changes, keep the same owner for all checkpoints and pause it at the indicated boundary.
- A missing receipt reader must not hold up the account layout. Use deterministic fixtures until the real reader passes. A pending prototype review must not block consumption of already verified UI contracts.

## Shared resources

Resource | Writer and order | Required check
--- | --- | ---
Brand and headers | Identity edits brand values, legal adds links, account adds the third row. Sharing owns edge rules only. | Compare default output, second name, guest and member drawer. Keep local draft access.
Public documents | Legal owns sources and dual build snapshots. Acceptance consumes the versioned manifest. | Match language, effective version, digest and full historical contents between images.
Design system and locales | Use the integrated Czech baseline. Reserve component API, exports, tokens, locale JSON, catalog and reference changes for one UI worker at a time. | Run tokens after token changes. Compare all views in en, ua and cs. Never replace a reference just to clear a failure.
Account hooks | Provider worker establishes callback and renewed proof. Acceptance owns pending state. Account consumes both and owns actions. | Verify /account return, authorization, retries and unchanged plain session fields plus scoped negotiated controls. Preserve existing login entry order.
Django migrations | One slot for the latest leaf, model discovery and compatibility fixtures. Journal first, receipts second, any needed account changes last. | Review migration graph against actual Czech and REST changes. Check populated data and rollback. Never renumber unrelated migrations.
Generated API | Each operation owner reserves the same serialized slot. Regenerate schema and validators together at that revision. | Use the development gateway. Require api:generate, api:check, api:test and strict api:verify for each affected feature during work and before completion.
Privacy writes | Retention owns journal and expiry. Sharing owns withdrawal. Account owns erasure. | Verify consistent locks, concurrent save and restore, journal continuity and isolated recovery.
Release infrastructure | Readiness owns release-check extensions. Provider owns settings. Sharing owns share headers. Cloud worker owns infrastructure. | Serialize gateway templates, settings, build inputs, launcher and workflow edits. Use isolated ports for tests.
Selected prototype | Keep Launch A · One page and both fixtures for upcoming changes. | Record the shared comparison and retention decision against changes 3, 4 and 5.

## Existing work outside the batch

- Czech support is integrated. Preserve locale and migration coverage. Wheel geometry remains independent.
- The integrated trash service already checks entry versions and retains PurgedReceipt rows. Verify delayed retries before enabling expiry.
- The five REST changes are archived. Use v2 only for products. Serialize the two terms operations before the three account operations. Extend discovery controls, OpenAPI inventory, generated pair and strict evidence at each stage. Preserve v1 readiness and development readers and exercise retired routes on every listener.
- `harden-production-deployment` owns live staging controls 5.3 and 5.4. Reuse actual evidence only if the candidate is identical. Never close its tasks from local results.
- `deploy-lightsail-neon` owns proposed cloud adapters, workflows, backup infrastructure and cloud execution. Its planned lifecycle and monitoring may overlap declined 11.6 and 11.8. No implementation of those features is authorized here. Resolve any incompatible cloud scope before execution. Preserve required expiry, restore, security and availability checks.

## Final checks

Use the [launch readiness tasks](tasks.md). Keep private staging, protected evidence and actual release decisions separate. Do not archive before resolving each change’s verification gaps and checking overlaps in main specs.
