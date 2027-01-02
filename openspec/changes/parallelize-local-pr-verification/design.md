# Design

## Context

The [local runner](../../../testing/deployment/verify-pr.sh) executes the six groups in sequence.
Seven successful local logs showed median times of 438 seconds for Storybook and 546 seconds for both journey shards plus style tests.
These times exclude setup and provider checks. See [the proposal](proposal.md) for scope.

The reference Mac has an M5 Pro, 18 cores and 48 GiB of memory.
A prebuilt catalog on a nearby revision produced these results for the same 117 tests.

| Host workers | Seconds | Result |
| ---: | ---: | --- |
| 2 | 29.0 | 117 passed |
| 4 | 17.2 | 117 passed |
| 6 | 14.8 | 117 passed |
| 8 | 15.5 | 117 passed |

Other checks ran during a full six-worker attempt. CPU idle time fell below 1% and swap use reached about 14 GiB.
The operator stopped the attempt after 404 passes and one unexplained failure. These samples do not establish a safe maximum or typical load.

## Goals / Non-Goals

Keep the command, all checks and all six group results. Reduce the longest dependency path while the Mac remains usable.
Preserve existing container boundaries for Linux rendering, fresh databases, recovery and release checks.
Exclude production changes, new API operations, UI work, shared test results and a persistent background service.

## Decisions

### Schedule individual checks

Keep the shell entry point. A Python 3.12 process per run starts subprocess groups and monitors exits with the standard library.
Shell background jobs alone cannot coordinate separate worktrees. A permanent service adds a second installation and lifecycle.

Define each job by ID, group, arguments, working directory, environment changes, prerequisites, resource claims and expected outputs.
Define each result by run ID, revision, job ID, status, queue time, duration, actual workers and evidence paths.
Reject cycles, missing prerequisites, unknown jobs and duplicate producers before dispatch.
Compare the plan with an independent inventory from the original runner. Include nested commands, flags and counts.
Test these contracts with a fake clock and child processes before connecting real commands.

Acquire exclusive access to this worktree before preparation. Check the revision and clean status before work and after cleanup.
Start eligible jobs with the longest remaining path first. Use recorded durations only for ordering.
Age pending jobs to prevent starvation. Keep one owner for each writable path.

| Work | Dependencies and exclusions |
| --- | --- |
| Preparation | Preserve local IDs, strict validation, tool checks, npm ci and Chromium installation. Serialize writes to shared browser caches. |
| Workflow integrity | Run OpenSpec, workflow rules and actionlint when ready. Reserve dependencies for audits and frontend source checks. Keep privacy and rollback apart from restore rehearsals. |
| Backend | Keep harness discovery, normal verification, explicit strict verification and upgrade. Charge their internal Compose and HTTP work to the budget. |
| Frontend | Build Storybook once after installation. Share that immutable output between host tests and pinned Linux boards. Keep checksums, reference tests and candidate suppression. |
| Frontend coverage | Keep unit tests and the application build. Protect generated assets and type inputs from concurrent writers. Check continuity only after all required reports and builds exist. |
| Browser | Retain free-wheel tests, shard 2, flag-on styles, seven provider configurations and the separate registration-to-erasure journey. |
| Live API | Retain shard 1. Serialize strict flag-on verification, inventory and recovery protection tests, strict flag-off verification and receipt creation. |
| Containers and recovery | Retain Compose validation, deployment discovery, pinned database pull, image builds, TLS, roles, offline recovery, privacy restore, retention, rehearsal and gateway smoke tests. |

Keep both shards on their existing fresh projects. Release the journey project before the next shard starts.
Use host workers inside each project. Avoid additional stacks for browser concurrency.
Preserve separate disposable environments inside checks that require them.
Serialize image operations that share a tag, including identical revisions in different worktrees.

### Share capacity across worktrees

Use a private per-user directory on the host outside all checkouts. All local coordinators use the same path.
Protect the reservation ledger with a short advisory file lock. Replace the ledger atomically.
Reserve worker slots, Docker capacity and exclusive resources together. Release the lock before waiting or starting a job.
A run cannot hold part of a request while it waits for the rest.

Track owner, process start identity, job group, run ID and resource claims. Never treat a PID or an expired heartbeat alone as proof of exit.
Supervise descendants and retain claims until they stop. Reconcile owned Compose resources after an interruption.
Block conflicting work when ownership remains uncertain. Never remove another run's files, images or volumes.

Sample CPU idle time, memory pressure, swap growth and disk headroom before dispatch and periodically during work.
Count internal Playwright and Vitest workers against the same global capacity. Reserve estimated capacity for builds and Docker jobs.
Enforce both an aggregate limit and category limits. A worker slot represents one concurrent test worker or its measured equivalent.
Use one shared permit for heavy Docker jobs initially. Include the peak cost of existing nested projects.
Release build capacity during browser execution. Continue to charge the running services for memory and CPU.
Overlap a lighter check only when its claims fit. Keep privacy and restore work mutually exclusive across worktrees.

| Trial profile on the reference Mac | Total slots | Storybook ceiling | Other concurrent host jobs |
| --- | ---: | ---: | ---: |
| Light | 8 | 6 | 3 |
| Normal | 6 | 4 | 2 |
| Heavy | 3 | 2 | 1 |
| Overloaded | 0 new | 0 new | 0 new |

These ceilings apply across participating runs. Start at normal or lower. Enable six only after repeatable full runs.
Calibrate CPU and swap thresholds against recorded samples. Reserve disk for temporary files and cleanup.
Reduce admissions immediately on pressure. Increase one level after three healthy samples.
Keep active batches intact. Recalculate worker counts at the next batch boundary.
Allow cleanup regardless of pressure. If a job exceeds capacity, split eligible batches or wait for sufficient capacity.
Use one shared serial permit when optional sensors fail and capacity is safe. Report unresolved resource shortages as blocked.
Fail closed if the ledger cannot establish exclusive ownership.

### Separate browser state before adding workers

The [mock provider](../../../backend/tea/tests/fixtures.py) returns identity 42. A separate browser context alone cannot isolate account writes.
The [availability tests](../../../frontend/browser/tasting/availability.spec.js) change the default wheel.
The [publication test](../../../frontend/browser/tasting/publication.spec.js) creates immutable versions.

1. Discover each original shard with its existing configuration before filtering. Keep repeated occurrences and suite order where state matters.
2. Allow concurrent execution only for reviewed independent cases. Treat unknown cases and tests with shared hooks as exclusive by default.
3. Give each independent case a fresh browser context and a unique fixture namespace for its run, shard, case and attempt.
4. Bind the namespace to the local mock callback only. Derive distinct provider subjects and emails. Preserve intentional reauthentication within a case.
5. Keep the existing identity for serial fixtures and CI. Reject malformed parallel identities. Never expose this fixture in production.
6. Give admin writes, shared accounts, premium grants, password overrides and global mutations exclusive access to the project.
7. Drain workers before each change of flags or providers. Preserve API restarts, gateway discovery and readiness checks.
8. Check restoration before reuse. Keep irreversible publications last where ordering permits. Otherwise restore a fresh environment before dependent cases.

Keep application authorization, CSRF, transactions and database constraints intact. Check two simultaneous logins through the real test gateway.
Prove that edits, grants and erasure in one account do not affect the other.

Use separate report and output paths per run, shard, batch and flag mode.
Partition the original discovery list before dispatch. Never apply the shard filter again to a reduced list.
Compare actual occurrences in both directions with each original shard and the full discovery list.
Check flag-on repeats separately. Keep the existing continuity checks and baseline identities.
Use one writer for each canonical report. Reject stale, duplicate, skipped, failed or missing results.

### Preserve evidence and report elapsed time

Keep the API report under one writer. Check the flag-on result. Save it privately before the next invocation replaces it.
Check both modes against the same candidate. Run the existing receipt writer immediately after flag-off success.
Keep numeric local IDs, freshness checks and exclusive receipt creation. Never promote local evidence.

On failure, stop dispatch. Cancel owned subprocess groups, allow cleanup, and record incomplete jobs.
Retain private diagnostics outside the worktree with failing test IDs and sanitized assertion details.
Exclude credentials, session data and response bodies. Fail on cleanup errors or revision drift.

Measure monotonic time from invocation through cleanup and the final Git check.
Record elapsed time, queue delays, resource waits, critical path, worker counts, peak pressure and check results.
Report the 300-second target per run. A timeout would discard evidence and cannot meet the target.

### Frontend review

The verification harness owns browser dispatch and report checks. Name isolation rules explicitly for readability.
Keep serial behavior predictable for existing callers. Keep fixture state beside the browser helpers for cohesion.
Use existing package aliases to keep test tools independent of production code.
The planned JavaScript helpers change no TypeScript exports, API types or UI effects.
Reuse the full Storybook catalog and design system without new stories or baseline edits.

## Risks / Trade-offs

- Resource contention can invalidate a fast sample. Retain the failing test ID and repeat the same cases under controlled load.
- Shared accounts can hide interference. Require isolation tests before admitting any authenticated case to parallel execution.
- Serial checks can exceed five minutes. Report the measured constraint and remaining gap without weakening checks.

## Migration Plan

1. Preserve a serial mode with the same inventory and evidence requirements. Compare it with the original command before changing the default.
2. Exercise two worktrees, identical commits, load changes, cancellation and orphan recovery. Check that neither run consumes the other's evidence.
3. Compare serial and adaptive runs on the same clean revision and machine. Record cold and warm cache conditions separately.
4. Run three consecutive warm trials at normal load. Include dependency installation, all waits and cleanup in each trial.
5. Record every duration, median and worst time. Claim repeatable success only if all three pass within 300 seconds each.
6. Report cold and concurrent runs separately against the same target. Record failures and retries without discarding slow runs.
7. Enable adaptive scheduling only after parity and isolation checks pass. Use the same shared reservations in serial fallback mode.
8. If isolation regresses, restore serial dispatch and rerun all affected checks. Keep GitHub and protected release procedures unchanged.
