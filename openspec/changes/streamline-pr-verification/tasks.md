# Tasks

## 1. Establish the verification contract

The coordinator owns both workflows and the CI sections of the workflow tests.

- [x] 1.1 Map each job to the local procedure. Select a startup check and a guest tasting.
- [x] 1.2 Implement the smoke test. Keep the protected push jobs, artifacts and release controls.
- [x] 1.3 Check the required status names. Reject failed, skipped and conditional smoke checks.

## 2. Require local checks and clear instructions

The local procedure depends on the job inventory in task 1.1.

- [x] 2.1 Supply one command for all six groups. Document dependencies, isolation, cleanup and failure handling.
- [x] 2.2 Require passing results before pull request creation. Record the commit. Repeat affected checks after changes.
- [x] 2.3 Require ASD-STE100 from Propose through archive. Check the instructions with the skill linter.

## 3. Integrate and test

The coordinator integrates groups 1 and 2.

- [ ] 3.1 Run all six groups in the task worktree. Record the results.
- [ ] 3.2 Check concurrent worktree isolation. Coordinate the protected workflow hash and artifact requirements with the release owner.
- [ ] 3.3 Check both required GitHub statuses on the pull request. Record the duration and rollback procedure.
- [ ] 3.4 Run strict OpenSpec and workflow checks. Review the final change against each requirement.

Archive the completed work before merge. Update local main immediately after GitHub reports the merge.
