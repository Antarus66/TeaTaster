# Tasks

## 1. Establish the verification contract

Owner: coordinator. Paths: `.github/workflows/`, `testing/deployment/`, and release workflow consumers. Read the six current jobs and protected release checks. Record required contexts and the current main workflow pin.

- [ ] 1.1 Map every existing job step to the local procedure or protected main workflow. Select a bounded startup and browser journey for pull requests.
- [ ] 1.2 Implement and test a fast required pull request status. Keep protected main jobs, artifacts, and release validation unchanged.
- [ ] 1.3 Update workflow integrity checks and any status references. Verify failed and skipped critical checks block merging. Measure the new GitHub check duration.

## 2. Require local verification and clear instructions

Owner: coordinator. Paths: `AGENTS.md` and the local procedure. Start after task 1.1 fixes the check mapping. Read backend, frontend, API, and deployment verification instructions.

- [ ] 2.1 Document executable commands for all six current jobs. Specify applicability, dependencies, isolated worktree resources, cleanup, and failure handling.
- [ ] 2.2 Require passing applicable checks on the final task revision before pull request creation. Require reruns after relevant changes and record results.
- [ ] 2.3 Require the ASD-STE100 skill for Propose, Apply, Parallel Apply, verification, and archive. Check the instructions with the skill linter.

## 3. Integrate and verify

Owner: coordinator. Depends on groups 1 and 2. Own shared workflow and agent rule edits.

- [ ] 3.1 Run the complete local procedure in an isolated worktree. Record check results and any unavailable dependencies.
- [ ] 3.2 Verify the protected main release contract and artifact paths. Prepare the independently approved workflow pin update. Verify concurrent worktree isolation.
- [ ] 3.3 Verify the fast GitHub check and branch protection migration in the repository. Record timings and rollback steps.
- [ ] 3.4 Validate OpenSpec and all affected workflow checks. Review the final change against each requirement.

After Apply, archive this change. Merge its pull request after required checks and approvals pass. Update local main immediately after GitHub confirms the merge.
