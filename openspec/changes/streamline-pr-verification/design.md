# Design

## Context

Pull requests and protected pushes share six jobs. Production requires all six results and the aggregate result for a protected push.
Branch protection requires two GitHub Actions statuses. The application ID is 15368.

## Goals / Non-Goals

Reduce the time between pull request creation and merge. Keep detailed checks in the task worktree.
Preserve production authorization and release evidence. Keep branch protection in effect.

## Decisions

1. Run one smoke test on pull requests and merge groups. Start a disposable gateway, database, API and web application.
   Check API readiness. Start a guest tasting in Chromium. Check that the aroma wheel appears.
2. Keep the required status names. **Frontend architecture** reports the smoke result.
   **Tea Taster CI** accepts only success. Failure, cancellation or a skipped job blocks the aggregate.
3. Run all six groups locally before pull request creation. Use one script in a clean worktree.
   Use separate Compose projects, loopback ports and temporary directories. Repeat affected checks after edits.
4. Require every agent to use ASD-STE100 from Propose through archive.
   Include parallel work, review, updates, sync and handoffs.

## Risks / Trade-offs

The smoke test cannot detect every regression. The agent must record local results.
Concurrent worktrees share Docker capacity. A protected push can still fail after merge.
Production requires independent evidence for the selected revision.

## Migration Plan

Keep the existing workflow path for pushes to `main`. Keep all seven job names.
Keep `tea-<sha>-1` and `contract-<sha>-1` with their formats, digests and three-day retention.
Only the push workflow supplies release evidence. The release owner must refresh the approved code hash before activation.

The workflow SHA-256 changes from `7116478b95ee298b26a7da5569ef7dc213ae93478dd9d8dea7a34192da40aaa2`
to `4ab5e36f4cd33e911d668851ad7df1b81c97391f06c2c840cb4cf07fef12779c`.
The release owner checked compatibility with the production work in PR #69.

Check the two statuses on the first pull request. Record the duration in that request.
To restore the previous checks, revert the workflow split and its policy tests together.
Repeat the release review before activation.
