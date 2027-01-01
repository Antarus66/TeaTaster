# Verification

## Local checks

The coordinator ran `bash testing/deployment/verify-pr.sh` on commit `28d72e71`.
All six groups passed in 38 minutes and 36 seconds.
The host ran macOS ARM64, Node 24, Python 3.12 and Docker.

- Both backend modes passed 489 tests. The harness passed 117 tests.
- The frontend passed 827 unit tests, 926 Storybook checks and 19 Linux board comparisons.
- Both browser shards passed all 181 tests. The flag checks and 12 account journeys passed.
- Both live API modes passed. The receipt covered 530 cases and 210 retired routes.
- All 352 deployment tests passed. The image builds, privacy, retention and recovery drills passed.
- Strict OpenSpec, actionlint, workflow rules, negative tests and audits passed.

Four typography tests exceeded 30 seconds in the emulated Linux browser.
The local procedure runs the catalog on the host. It retains the pinned Linux browser for pixel comparisons.
No timeout, assertion or reference image changed.

A separate worktree passed the smoke test during a browser run.
The two gateways used separate projects and loopback ports.
After the changes from main, the frontend passed 933 Storybook checks and all 19 boards.
The live contract, audits, workflow checks and OpenSpec passed again at `959d36d3`.

## Review

The frontend browser suite owns the smoke test. It uses the public button name and checks the aroma wheel.
A single test keeps the journey readable. An isolated gateway gives each run a predictable starting state.
The test keeps related steps together and uses no feature internals.
No product interface, TypeScript, backend behavior or data contract changed. No exception applies.

The release owner and the coordinator checked the combined workflow rules for PRs #69 and #76.
The push jobs and artifact definitions match the previous workflow.
The aggregate accepts only success. Failure, cancellation, a skipped job and a missing result each failed the test.

## GitHub checks

[Run 53183901773](https://github.com/Antarus66/TeaTaster/actions/runs/53183901773)
on PR #76 passed both required statuses for `959d36d3`.
GitHub reported 2 minutes for **Frontend architecture** and 2 seconds for **Tea Taster CI**.
The [previous workflow on PR #72](https://github.com/Antarus66/TeaTaster/actions/runs/53173658832) took about 20 minutes.
These measurements cover individual runs. The design includes the rollback procedure.
