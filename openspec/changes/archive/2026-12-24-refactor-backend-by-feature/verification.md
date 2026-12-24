# Backend integration review

The comparison starts at `4e258406b4abc115227e2259398ab947a5edc74b`.
All changes are local to `refactor/backend-features`. The client and the original checkout have separate owners.

## Dependency review

The coordinator checked ancestry with `git merge-base --is-ancestor`.
Each implementation and merge below is an ancestor of `fe092b3`.
Collection, accounts and wheels all started from the accepted preparation commit `f4dd86a`.
The integrator tested each combined tree before releasing its successor.

| Change and evidence | Incoming tip | Tested integration | Django tests | Additional result |
| --- | --- | --- | ---: | --- |
| [Harness](../2026-12-24-establish-backend-architecture/verification.md) | 7e3f6c3 | 89c4161 | 38 | 42 harness tests and deliberate negative controls |
| [Preparation](../2026-12-24-prepare-backend-feature-boundaries/verification.md) | 23fe54c | 707ee38 | 43 | 9 browser journeys and the original image check |
| [Collection](../2026-12-24-refactor-backend-collection/verification.md) | 8621921 | 4893a1c | 52 | 10 journeys |
| [Accounts](../2026-12-24-refactor-backend-accounts/verification.md) | 084eb5d | 574c9bd | 59 | 20 journeys |
| [Wheels](../2026-12-24-refactor-backend-wheels/verification.md) | c4f52d4 | 3ecb780 | 64 | Separate publication and 19 combined journeys |
| [Tastings](../2026-12-24-refactor-backend-tastings/verification.md) | 67e312e | 4aef3b8 | 85 | 45 journeys and original assertions |
| [Sharing and trash](../2026-12-24-refactor-backend-sharing-and-trash/verification.md) | 8c12ffc | ef1dd9e | 95 | 20 journeys, 21 focused tests and two additional HTTP comparisons |

The harness captured the original schema, migrations, tests, seed and specification inventory.
Preparation added a live comparison with the original code.
Each feature merge passed all 180 requests, 112 route records, 23 operations and ten model snapshots.
No merge changed the frozen schema, migration bytes or client. The harness rejected new findings at each step.
The last two sharing comparisons covered 140 and 95 requests. The sets overlap.
They included missing revisions, malformed consent, repeated deletion, restored links and the purge limit.

## Before the model move

At `fe092b3`, the default check matched 80 known occurrences. They comprised 60 lint,
seven formatting and 13 registration findings. No occurrence was new or obsolete.
The [two-way check](../../../../testing/backend/upgrade.py) creates its input from the original commit on each run.
The [probe](../../../../testing/backend/upgrade_probe.py) compares Django field definitions, relation targets,
options, tables, string labels, application and middleware order, registrations, reverse names and sorted rows.
It keeps session data, links, notes and signed state inside disposable jobs and process memory.

The pre-move check passed on a populated copy and on a second copy after writes.
The resulting database contained four accounts, one identity, two wheel versions, 170 nodes and one head.
It also contained seven tea types, 104 teas, four tastings, four groups, four picks and two grants.
The check compared all 84 permissions, 21 content types and 42 migration records.

## Decision and handoff

The last passing backend candidate is `d1d9487db1b1863a473c152e2708b994e1e17c5d`.
The integrator accepts this backend with the original client. No observed backend contract or behavior changed.
The following reports use the same source revision.

- [Backend](backend-results.md) covers strict verification, database compatibility, HTTP and the source audit.
- [Client](frontend-results.md) covers the original browser journeys, design checks and pre-existing differences.
- [Platform](platform-results.md) covers all four local stacks, recovery, privacy and external limitations.
- [Coverage](coverage.md) accounts for 396 original scenarios and the 15 new harness scenarios.

The application review found 393 passing scenarios, three failing scenarios, zero blocked and zero unverified.
All 15 harness scenarios passed. The original implementation reproduced all three application failures.
The review found no new failure. It does not establish full compliance with every application specification.

Keep scenarios 123, 157 and 159 open. The design system and localization owners must reconcile the conflicting
requirements with the approved typography, controls and terminology in a separate UI review.
Changing them here would change the original client. No UI change or new design approval forms part of this backend work.

**Frontend integration.** Use the exact backend candidate above. Record the frontend commit separately.
Combine them on an isolated branch. Preserve both sets of agent instructions and OpenSpec rules.
Repeat the backend comparison against `4e25840` and the gateway journeys on that combined revision.
Combined acceptance remains pending. The separate frontend plan and its local skills remain in the original checkout.

**Rollback.** Keep the original application revision available. On a new branch, revert affected integration commits
in reverse dependency order. Use the first parent for merge reversions. Include dependent fixture and reference-policy changes.
Repeat the appropriate checks against the original. The populated rehearsal checked backward reads after candidate writes.
No database migration, data edit, production deployment or release approval belongs to this change.
