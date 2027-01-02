# Proposal

## Why

Local checks can take 30 minutes before a pull request. Independent worktrees compete for the same CPU, memory and Docker resources.

## What Changes

- Keep `bash testing/deployment/verify-pr.sh` as the entry point. Use Python to schedule independent checks across all six groups.
- Share one adaptive worker budget across local worktrees. Limit internal workers and simultaneous Docker workloads.
- Run independent browser tests on the host. Isolate test identities and reports. Give changes to shared state exclusive access.
- Keep every existing check, including both backend commands, both journey shards, both API flag states and the pinned Linux comparisons.
- Target 600 seconds from invocation through cleanup. Report time and correctness separately. Never skip a check to meet the target.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `pull-request-verification` gains requirements for shared capacity, safe concurrency, complete evidence and elapsed time.

## Impact

Local verification owns the runner, its guides and its results. The browser harness owns Playwright fixtures and coverage checks.
The disposable OAuth adapter supplies test identities. Production accounts, access rules, APIs and schemas stay unchanged.
Use the existing design system and Storybook catalog without visual changes. Keep GitHub workflows and protected release evidence independent.

**Parallel implementation.** No active change blocks this work. This change owns `testing/deployment/verify-pr.sh`, new local scheduler modules, local dispatch in `journeys.sh` and `testing/mock_wsgi.py`.
It also owns test helpers in `frontend/browser/` and report checks in `frontend/verification/architecture/continuity/`.
After the coordinator checks the job and report contracts, budget, scheduling and browser work can proceed independently.

`prepare-first-production-release` owns the free journey and its assertions.
`deploy-lightsail-neon` and `harden-production-deployment` own deployment and recovery behavior.
`verify-public-launch-readiness` owns launch evidence.
Call those checks unchanged. Coordinate any edits to their shared entry points before integration.
