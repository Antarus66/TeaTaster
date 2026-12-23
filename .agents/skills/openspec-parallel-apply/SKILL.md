---
name: openspec-parallel-apply
description: Coordinate parallel implementation of multiple approved Tea Taster OpenSpec changes from one Codex conversation. Use for explicit parallel apply, batch implementation with subagents in Git worktrees, or a read-only preview of the batch schedule.
---

# Parallel OpenSpec implementation

Act as the coordinator. Own scheduling, integration, verification and archiving.
Use real subagents for independent work. Keep the user in this conversation.

## Interpret the request

- Accept named changes or "all ready changes". Treat that explicit selection
  as authorization to implement the selected scope locally. For a bare invocation
  use changes already approved in the conversation or project. CLI readiness
  alone does not establish approval. If scope remains unclear, show the ready
  list and ask once for the selection. Respect deferrals and unresolved decisions.
- **Plan only** ends after discovery and scheduling. Do not edit, create
  worktrees, launch workers, run builds or archive in that mode.
- **Leave open** skips both spec sync and archive. Otherwise aim to archive
  verified work. Respect user limits on concurrency, commits and integration.
- Execution includes local branches, worktrees, scoped commits and merges into
  a dedicated integration branch. Never push, deploy, publish, merge into the
  original branch, or discard unrelated work. Do not run deployment hooks.

## Discover and schedule

1. Read applicable AGENTS.md files, README.md, openspec/config.yaml,
   openspec/architecture.md, openspec/roadmap.md and relevant main specs.
   Record the original absolute root, branch, HEAD, index and working state
   with Git including untracked paths. Inspect `git worktree list --porcelain`.
2. Run `openspec list --json` and `openspec validate --all`. Record baseline
   failures. Follow the sibling openspec skill's root and recovery checks.
   This workflow expects repo-local planning files. If planning is external,
   verify independent isolation before allowing concurrent writes.
3. For each active candidate run `openspec status --change "<name>" --json`
   and `openspec instructions apply --change "<name>" --json`. Read returned
   context files, proposal, design, tasks and deltas. Inspect existing code,
   tests and overlapping active plans, including excluded ones. Use exact names
   from the inventory. Honor blocked states and lifecycle errors. Route
   all_done changes to verification, checking that the code exists on the base.
   Resume partial work only from a base containing its implementation.
4. Build a dependency graph and conflict table. Start with the **Parallel
   implementation** note under Impact from [Propose](../openspec-propose/SKILL.md),
   the design contracts and task ordering. Recheck them against the current
   base and all active plans. Derive missing details for older plans and
   report any changed assumptions. Independent task groups stay with their
   change's worker. Separate required ordering from potential overlap.
   Check shared APIs, schemas, migrations, UI components,
   routes, lockfiles, runtime resources and requirements. For Tea Taster inspect
   token and component consumers, shared page styles and browser fixtures.
   Apply roadmap ordering to the changes it covers. Resolve cycles or missing
   prerequisites explicitly. Never silently expand scope.
5. Show a compact table of changes, prerequisites, shared resources, effort and
   state. Prioritize long dependency chains and changes that unblock others.
   Assign one owner to each shared contract or serialize conflicting edits.
   Allow concurrent consumers only against a stable agreed interface.
   In execution mode continue immediately with eligible work.

## Prepare a reproducible base

- Choose a unique batch ID. Create a sibling directory outside the repository
  for this batch. Use `git worktree add -b codex/parallel-integration-<id> <path> <original-sha>`
  for a separate integration checkout. Leave the user's checkout and index intact.
  Run all subsequent writes in batch worktrees. Never reuse an occupied path,
  force a checkout, stash user work or reset a user's branch.
- Compare approved artifacts with the base. For uncommitted plans, copy only
  the reviewed selected change files, including .openspec.yaml and nested specs,
  preserving relative paths. Check for deletions, staged differences, symlinks,
  ignored files and concurrent edits. Resolve ambiguous versions before copying.
  Review the scoped diff and commit the exact plans on integration. Never copy
  secrets, local environments or unrelated edits. If required implementation
  lives elsewhere, locate its authorized commit or isolate the affected blocker.
- Verify the selected plans and sibling skills are visible in integration.
  Run baseline checks there. Record the last verified integration SHA.
  For each dispatch create a fresh worker worktree with
  `git worktree add -b codex/<id>/<change> <worker-path> <verified-sha>`.
  Supply absolute paths. Git worktrees share refs and objects.
- Allocate distinct Compose project names, ports, disposable databases,
  build outputs and browser sessions. Follow README.md test overrides, replacing
  example port and project values consistently. Check fixed bindings and volumes.
  Serialize tests if isolation is unavailable. Share safe download caches only.

## Dispatch and replenish

Keep a coordinator ledger with change, state, prerequisites, owner, path,
branch, base, result SHA, checks and blockers. Track pending, blocked, ready,
implementing, reviewing, integrating, verifying, completed and archived work.

Use the actual available agent slots, up to ten concurrent workers by default.
Count the coordinator and other live agents against runtime limits. Reuse idle
agents with fresh assignments where supported. Never ask the user to open
additional windows. If delegation is unavailable, state the limitation and
execute eligible work serially in the isolated checkouts.

Send each worker this assignment with all placeholders filled in:

> Implement only <change> in <absolute-path> on <branch> at <base-sha>.
> Ownership boundaries and shared contracts are <constraints>. Use <resources>.
> Before editing verify Git root, branch, HEAD and OpenSpec root in that path.
> Use explicit working directories for every command and absolute edit paths.
> Read local instructions and follow the sibling openspec-apply-change skill
> for this exact change, including lifecycle handling and task tracking.
> Leave selected prototypes intact. Reserve their final comparison, cleanup
> and cleanup checkbox for the coordinator. Report IDs, paths and gaps.
> Respect the design and existing conventions. Implement other remaining tasks,
> add tests, confirm checkboxes against actual results and review the diff.
> Run affected tests, lint, type checks, builds and openspec validate <change>.
> Escalate conflicts or missing decisions to the coordinator. Continue independent
> tasks when safe. Do not change other plans, sync main specs, archive, merge,
> push, spawn agents or edit outside your worktree. Stage only owned files.
> Commit locally and report change, branch, SHA, progress, files, commands and
> results, shared contract effects, risks and integration instructions.

While workers run, review returned work and prepare cross-feature checks.
Wait for completion events when no useful work remains. Refill free slots as
soon as eligible work exists. Release hard dependencies only after successful
integration checks. If a worker stalls or fails, inspect its checkout and
preserve progress before reassignment. Never assign two writers to one tree.
Continue independent work while resolving blockers. Report progress concisely.

## Integrate and verify

1. Inspect each worker's actual diff from its recorded base, commit ancestry,
   remaining local edits, test evidence and acceptance scenarios. Return defects
   to the owner. Use an independent reviewer when capacity permits, prioritizing
   data integrity, migrations, access control and cross-feature interactions.
2. Serialize merges in the clean integration worktree. Record the last good SHA.
   Merge the reviewed SHA with `git merge --no-ff --no-commit <sha>`, inspect
   the combined diff, resolve conflicts according to both plans and run affected
   checks before committing. Handle already-integrated work without empty commits.
   On failure repair and retest or abort the pending batch merge, retaining
   worker commits. Never dispatch from a failing or uncommitted merge.
3. After integration verify combined behavior, failure cases and regressions.
   Use current README.md and package scripts for frontend lint, typecheck,
   unit tests, production build, Django tests, migrations and browser journeys.
   Run `openspec validate --all`. Distinguish baseline failures, regressions,
   skipped checks and unavailable credentials. Fix batch regressions and retest.
   Keep insufficiently verified changes open.

4. For selected prototypes, the coordinator alone runs the final
   [Apply cleanup task](../openspec-apply-change/SKILL.md) once on integration
   and reports comparison, removals and final catalog checks. Check the original
   source location too. An empty worker or integration checkout proves nothing
   about untracked prototypes. If removal requires writing outside authorized
   batch worktrees, preserve the original, report the path and leave cleanup
   and archive pending for Apply in the owning checkout.

## Archive and hand off

Only the coordinator archives. Unless asked to leave open, process completed,
verified changes in dependency order on integration. Recheck tasks and compare
overlapping deltas against current main specs before each archive. Follow the
sibling openspec-archive-change skill, including sync assessment, user choices,
lifecycle and verification. Honor explicit sync instructions already given.
Surface unresolved choices together where possible. Never force an incomplete
archive or overwrite another requirement. Verify and commit each scoped archive
and spec update. Revalidate the final OpenSpec tree.

Stop only batch-owned services. Remove only clean worker worktrees created
by this run whose tips are ancestors of integration, checking with
`git merge-base --is-ancestor`. Preserve unresolved work, existing worktrees,
the integration checkout and branch. Never force cleanup.

Report results per change, integration path, branch and SHA, local commits,
checks and failures, conflicts, remaining blockers, archives and cleanup.
Give review commands comparing original SHA to integration. Flag any original
untracked plans still present and explain how they affect later checkout or
merge. Do not remove them from the user's checkout.
