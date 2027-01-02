---
name: openspec-parallel-apply
description: Default coordinator for authorized Tea Taster OpenSpec Apply, including one change. Dispatch small independent task packets asynchronously to parallel agents in isolated worktrees. Also use for explicit parallel apply, batch implementation or a read-only schedule preview.
---

# Parallel OpenSpec implementation

Act as the coordinator. Own scheduling, integration, verification and archiving.
Use real subagents for independent work. Keep the user in this conversation.
Async means dispatching ready packets and handling completion events while other
packets run in the active conversation; it does not promise unattended execution
after the turn ends. Maximize useful parallel work within actual agent capacity,
exclusive write ownership, dependencies and isolated resources.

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
- Execution uses a separate task branch/worktree and PR per change, with worker
  branches/worktrees per packet. Follow repository AGENTS.md for checks, commits,
  pushes, PRs and authorized merges. Never merge a PR containing a proposal until
  that change is applied, verified and archived. A leave-open request keeps its
  PR unmerged. Do not deploy, publish a release or discard unrelated work.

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
   report any changed assumptions. Split even one change into bounded task
   packets where independent ownership permits. Each packet names task IDs,
   prerequisites, exclusive paths, context inputs, acceptance checks and evidence.
   Keep coupled tasks together and explain groups that must run serially.
   Separate required ordering from potential overlap.
   Check shared APIs, schemas, migrations, UI components,
   routes, lockfiles, runtime resources and requirements. For Tea Taster inspect
   token and component consumers, shared page styles and browser fixtures.
   Apply roadmap ordering to the changes it covers. Resolve cycles or missing
   prerequisites explicitly. Never silently expand scope.
5. Show a compact table of changes, prerequisites, shared resources, effort and
   state. Prioritize long dependency chains and changes that unblock others.
   Assign one owner to each shared contract or serialize conflicting edits.
   Allow concurrent consumers only against a stable agreed interface.
   Discovery stays read-only, including lifecycle handling. In execution mode
   continue immediately with preparation for eligible work.

## Prepare a reproducible base

- Choose a unique batch ID. Create a sibling directory outside the repository
  for this batch. Use `git worktree add -b codex/<id>/<change>-integration <path> <original-sha>`
  for a separate integration checkout per change and its PR. For dependent changes,
  base the next branch on the verified prerequisite and keep its PR based on that
  branch until the prerequisite lands; then retarget to main and verify scope.
  Leave the user's checkout and index intact.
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
  Run baseline checks there. In that change's integration checkout, the
  coordinator follows leaf Apply steps 1–5, reads all current `contextFiles`, and
  handles `lifecycle.before` once per start/resume before implementation edits.
  Workers never repeat these actions. Honor CLI blocked states and lifecycle
  errors before dispatch; a summary never replaces required reads. Review and
  commit any authorized lifecycle writes before recording the verified base.
  Record the last verified integration SHA. For each dispatch create a fresh worker worktree with
  `git worktree add -b codex/<id>/<change>-<packet> <worker-path> <verified-sha>`.
  Supply absolute paths. Git worktrees share refs and objects.
- Allocate distinct Compose project names, ports, disposable databases,
  build outputs and browser sessions. Follow README.md test overrides, replacing
  example port and project values consistently. Check fixed bindings and volumes.
  Serialize tests if isolation is unavailable. Share safe download caches only.

## Dispatch and replenish

Keep a compact coordinator ledger with change, packet/task IDs, state,
prerequisites, owner, exclusive paths, worktree, branch, verified base, result SHA,
checks and blockers. Track pending, blocked, ready, implementing, reviewing,
integrating, verifying, completed and archived work. Store detailed evidence in
files and reference it by path and SHA instead of retaining full logs in context.

Use all available slots for useful independent packets, discovery or review,
counting the coordinator and other live agents against runtime limits. Do not
assume ten workers or create agents without bounded work. Prefer fresh agents
with self-contained narrow assignments and no inherited conversation where the
runtime supports it. Reuse an idle agent only when its existing context is useful;
otherwise retire it before replacing it within capacity. Do not change models
without user authorization. If delegation is unavailable or execution is explicitly
serial, report the reason and execute eligible packets serially in isolation.

Send each worker this assignment with all placeholders filled in:

> Implement only <change>, packet <id>, task IDs <ids>, in <absolute-path>
> on <branch> at <verified-base-sha>. Prerequisites are <verified-results>.
> Exclusive write paths are <paths>; shared contracts are <interfaces>.
> Read applicable AGENTS.md, the leaf openspec-apply-change skill in packet mode,
> and these authoritative context paths: <minimum-paths>. Acceptance criteria
> and required checks are <criteria-and-commands>. Use <isolated-resources>.
> Before editing verify Git root, branch, HEAD and OpenSpec root in that path.
> Use explicit working directories and absolute edit paths. Check current Apply
> state; stop on blocked state or lifecycle errors. Request missing context.
> Do not redispatch, expand scope, change canonical task checkboxes or plans,
> run lifecycle actions, remove selected prototypes, sync specs, archive, merge,
> push or edit outside your owned paths/worktree. The coordinator owns those.
> Commit only owned files. Return task IDs, branch, base/result SHAs, changed
> paths, acceptance evidence, check commands/results, evidence paths, blockers,
> shared contract effects and integration notes. Keep the report concise;
> leave detailed logs in referenced files. Report incomplete tasks explicitly.

Dispatch all ready nonconflicting packets immediately. While they run, review
returned work, integrate finished packets and prepare cross-feature checks.
Refill free slots as soon as eligible work exists; do not wait for a whole wave.
Wait for completion events only when no useful coordinator work remains. Release
hard dependencies only from a committed integration SHA with passing relevant
checks. If a worker stalls or fails, inspect and preserve its checkout and commits
before reassignment. Never assign two writers to one tree or overlapping paths.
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
   On failure repair and retest or abort the pending packet merge, retaining
   worker commits. Never dispatch from a failing or uncommitted merge.
   Only the coordinator writes canonical task checkboxes: after reviewing and
   integrating acceptance evidence, refresh Apply instructions, verify each
   returned sourcePath/line and description, update only fully satisfied tasks,
   then refresh instructions to confirm progress. Workers reporting success is
   insufficient. Complete `lifecycle.completed` once using the initial leaf Apply
   response only after the whole change meets its completion rules; never on
   packet completion, blocked state or pause.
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

For each change, push its scoped branch and open or update its separate PR.
Proposal-only PRs remain open. After Apply, verification and archive, satisfy
required PR checks and approvals and merge when authorized by repository policy.
Use a separate task worktree for each PR. Preserve the batch integration checkout.
After GitHub confirms each merge, run the post-merge command in `AGENTS.md`.
The command updates local main and checks the merge commit. It removes the merged
task branch and worktree when safe. If blocked, report the reason. Preserve the
affected work.

Stop only batch-owned services. Remove only clean worker worktrees created
by this run whose tips are ancestors of integration, checking with
`git merge-base --is-ancestor`. Preserve unresolved work, existing worktrees,
the integration checkout and branch. Never force cleanup.

Report results per change and packet, integration path, branch and SHA, PR link,
checks and failures, conflicts, remaining blockers, archives, cleanup and the
verified local main status. Distinguish packet completion, integrated behavior,
archive status and PR merge status.
Give review commands comparing original SHA to integration. Flag any original
untracked plans still present and explain how they affect later checkout or
merge. Do not remove them from the user's checkout.
