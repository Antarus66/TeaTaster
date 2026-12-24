# Harness acceptance

Original source `4e258406b4abc115227e2259398ab947a5edc74b`. The plan at `26b9b7c` changed no application files.
The shared contract tests passed in all worker trees at `07ba2a6`.
The coordinator owned the architecture and instructions. The three workers delivered style `2a91a1b`, boundaries `0010250` and runtime `fe661a3`.
The combined candidate was `7e3f6c3` on `refactor/backend-features`.

## Checks

A fresh detached checkout used Python 3.12.2, a new virtual environment and Ruff 0.14.10.
The [procedure](../../../../testing/backend/README.md) passed 42 harness tests.
The default command passed. The strict command exited 1 for the same 212 legacy occurrences.
The only report differences were the three source stage labels.
Both isolated runs passed build, database, nine migrations, two seeds with 170 stable IDs,
system checks, migration dry run, 38 original Django tests, 23 OpenAPI operations and cleanup.
No test failed or skipped. Independent original captures gave identical runtime and schema files.
Git showed no change to the references, original application, migrations, runtime dependencies, tests or frontend.
The original mock gateway passed all nine authentication and documentation journeys.

The integrator reviewed 74 boundary findings, 121 lint findings and 17 format findings.
The [legacy inventory](../../../../testing/backend/reference/legacy.json) records exact identities and counts.
Each feature owner removes the cause during its move. The integrator removes only the corresponding entries.
This transition permits verification of the original application during the move. End the transition at final integration.

## Scenario evidence

| Scenario | Passing evidence |
| --- | --- |
| First change without prior conversation | Both agent files direct history edits to the tasting query, view and tests. The guide distinguishes current modules from the target. All new links resolve. |
| Backend planning and review | In a disposable copy, OpenSpec emitted the expected proposal, design, tasks, Apply and Archive instructions. Each exception needs ownership, scope, reason, evidence and removal conditions. |
| Mixed scope | The original root UI instructions remain byte-identical. Backend history needs backend checks. A visual change needs design review and Storybook. A shared response and screen change needs both. |
| Registration and feature placement | Boundary fixtures accept feature registration and reject misplaced files, packages and definitions. |
| Forbidden dependency | Boundary tests cover static, relative, aliased and local dependencies. A disposable common serializer importing accounts failed SHARED. |
| Layer inversion or cycle | Model and service inversion tests and two cycle fixtures passed, including nested trash. |
| A new file violates the style policy | A disposable file failed format, F401 and I001. The style tests cover naming, line limits and Django rules. |
| Existing migration history | Style tests preserved input bytes and excluded only historical migrations. Runtime checks compared every numbered file. |
| Unchanged legacy code | Both reports listed exactly 212 original findings. Only default mode accepted them. |
| Replacement or duplicate | Verification tests rejected changed source, duplicate occurrences and different formatting bytes. |
| Removal | Verification tests reported obsolete entries and rejected recurrence. Both modes accepted clean fixtures. |
| Clean checkout | Both fresh projects removed their database and services. Existing developer services remained intact. |
| Missing prerequisite or failed test | Controlled unavailable Docker, database and Ruff checks blocked. Failed, skipped and missing test fixtures failed acceptance. |
| Contract drift | A disposable model edit failed the dry run. A changed readiness field failed schema comparison. A changed migration failed the history check. |
| Missing behavior evidence | The index contains 396 unique scenario keys from 17 specifications. Its report leaves behavior unverified. Full scenario evidence belongs to final integration. |

`openspec validate establish-backend-architecture --strict` passed. No deployment or release approval follows from these checks.
