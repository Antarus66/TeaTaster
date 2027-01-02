# Tasks

The Apply coordinator owns integration, shared edits, canonical task status and lifecycle actions.
Use `testing/deployment/local_pr/` for the Python package. Paths below use that directory unless they start at the repository root.
Each owner returns the checked revision, commands, results and gaps. Keep test logs private.
No prototype, product UI or API contract changes apply.

## 1. Freeze the contracts

The coordinator starts here. Read `design.md`, the delta spec, `testing/deployment/verify-pr.sh` and `docs/local-pr-verification.md`.
Own `contracts.py`, `inventory.json`, `test_contracts.py` and `README.md`. Groups 2 through 5 can proceed independently after 1.3.

- [ ] 1.1 Record every command, argument, variant, prerequisite and output in the inventory. Compare it with the original six groups.
- [ ] 1.2 Define job, reservation, browser batch and result contracts. Reject cycles, omitted jobs and conflicting outputs in tests.
- [ ] 1.3 Document the shared interfaces. Demonstrate a complete serial trace and rejection of an incomplete trace with fake jobs.

## 2. Share resources across worktrees

The budget owner requires 1.3. Read the shared contracts and the capacity section of `design.md`.
Own `budget.py`, `sensors.py`, their tests and `budget.md`. Return reservation traces.

- [ ] 2.1 Implement atomic reservations and fair queues. Race two worktrees for one slot and one image tag in tests.
- [ ] 2.2 Account for nested workers and existing Docker costs. Test pressure, recovery, missing sensors and unavailable ledger access.
- [ ] 2.3 Recover orphaned reservations safely. Test PID reuse, live descendants, interrupted writes and another run's active resources.
- [ ] 2.4 Document the trial limits, sampling intervals and fallback. Reproduce each decision with recorded samples.

## 3. Schedule checks and collect evidence

The scheduler owner requires 1.3. Read the inventory, `testing/deployment/contract.mjs` and `testing/deployment/images.sh`.
Own `scheduler.py`, `evidence.py`, their tests and `results.md`. Use a fake budget until integration. Return execution traces.

- [ ] 3.1 Schedule independent jobs with exclusive resource claims. Prove overlap and prerequisite order with timed child processes.
- [ ] 3.2 Keep both backend commands and all six groups. Compare serial and parallel traces against the independent inventory.
- [ ] 3.3 Preserve both strict API results and the receipt sequence. Reject stale, missing, reversed and mismatched evidence in tests.
- [ ] 3.4 Stop dispatch on failure. Test signal handling, child cleanup, dirty files, revision drift and failed cleanup.
- [ ] 3.5 Document private reports. Test redaction and timing at 299, 300 and 301 seconds, including waits and cleanup.

## 4. Isolate browser accounts

The fixture owner requires 1.3. Read `testing/mock_wsgi.py`, `backend/tea/tests/fixtures.py` and `frontend/browser/shared/login.js`.
Own `testing/mock_wsgi.py`, `testing/deployment/test_local_identity.py` and new fixture helpers and notes under `frontend/browser/shared/isolation/`.
Use the browser batch contract. Return gateway results without account data.

- [ ] 4.1 Scope test identities to each case and attempt. Check malformed inputs, serial compatibility and absence from production images.
- [ ] 4.2 Supply distinct contexts and identities to simultaneous logins. Prove reauthentication retains the intended user through the gateway.
- [ ] 4.3 Test isolation of writes, grants and erasure. Document the cases that still require exclusive access.

## 5. Partition browser tests and check coverage

The browser owner requires 1.3. Read `testing/deployment/journeys.sh`, `frontend/playwright.config.js` and the existing continuity checks.
Own new helpers and tests in `frontend/browser/parallel/`, report checks in `frontend/verification/architecture/continuity/` and `frontend/verification/README.md`.
Use the fixture contract with fake identities until group 4 passes. Return discovery and coverage comparisons.

- [ ] 5.1 Classify eligible cases and exclusive mutations. Test that unknown cases and shared hooks remain exclusive.
- [ ] 5.2 Partition each original shard into batches. Compare occurrence lists in both directions, including duplicate titles and flag-on repeats.
- [ ] 5.3 Isolate artifacts and merge reports per shard. Test missing, skipped, substituted, stale and duplicate evidence.
- [ ] 5.4 Document batch behavior. Check unchanged CI discovery, existing aliases, architecture constraints and the four frontend decisions.

## 6. Connect the runners

The coordinator requires groups 2 through 5. One writer owns `testing/deployment/{verify-pr.sh,journeys.sh}`, `runner.py`, integration tests and `docs/local-pr-verification.md`.
Use the checked contracts, original inventory and fixture evidence. Return the command transcript and comparison report.

- [ ] 6.1 Connect serial and adaptive dispatch. Check that the existing entry point retains installation, clean Git checks and local IDs.
- [ ] 6.2 Pass worker limits to host suites. Prove that higher worker counts add no Docker projects per worker.
- [ ] 6.3 Connect both gateway shards. Check exclusive access, restoration, readiness, style repeats and all seven provider configurations.
- [ ] 6.4 Document operation, failure recovery and serial fallback. Run the documented commands with competing worktrees and interrupted jobs.

## 7. Check the integrated change

The coordinator requires 6.4. Use the local verification guide and the migration plan in `design.md`.
Own `verification.md` in this change. Serialize benchmarks except for deliberate contention trials.

- [ ] 7.1 Run deployment tests and strict OpenSpec validation. Record the results and any gaps.
- [ ] 7.2 Run `npm run verify:frontend` from `frontend/` on the supported reference host. Check Storybook, design system coverage and unchanged visual references.
- [ ] 7.3 Exercise simultaneous accounts and exclusive cases through the gateway. Compare all identities and flags with the serial run.
- [ ] 7.4 Compare all six groups on one clean revision. Include both backend modes, upgrades, strict API evidence, privacy and recovery.
- [ ] 7.5 Repeat the full catalog at two and four workers. Investigate failures before enabling six under light load.
- [ ] 7.6 Measure cold, warm and competing runs. Record three consecutive normal warm trials, the worst time and each gap to 300 seconds.
- [ ] 7.7 Check cleanup, worktree status and evidence isolation. Record parity, timing, unresolved failures and the selected limits.

## Workflow follow-up

- Keep the proposal pull request open through Apply, review and archive.
- Repeat required checks on the final commit before delivery. Follow the repository merge and local main update rules.
