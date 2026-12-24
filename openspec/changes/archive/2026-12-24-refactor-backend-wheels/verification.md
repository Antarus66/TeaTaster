# Wheel verification

## Before integration

The wheels worktree used branch `codex/tt26b9/wheels`. The preparation revision was `f4dd86a`.
The implementation revision was `fca9d2f`. The original comparison used `4e25840`.

### Catalog and reader evidence

The [reader tests](../../../../backend/tea/features/wheels/tests/test_snapshots.py) cover pinned data without database queries.

- `iter_leaf_eligibility(root)` yields pairs of leaf IDs and outer-ring eligibility in tree order. A ring on any ancestor excludes the leaf.
- `iter_colored_leaves(root)` yields records with `id`, `en`, `ua` and `color`. Each leaf uses its own color, its nearest colored ancestor or white.

I compared both readers with the original tasting helpers on the two published trees and a synthetic nested tree.
The IDs, flags, bilingual labels, colors and order matched within each database.
For the cross-installation comparison, I substituted each seed name for its random UUID.
The ordered trees matched the original source for each edition.

| Edition | Branches | Leaves | Outer leaves | SHA-256 of the normalized tree with sorted JSON keys |
| --- | ---: | ---: | ---: | --- |
| Original | 14 | 120 | 120 | `851989148f5364ea69089a2b97f2903b1a2cd2cf3a76cc6ae0e062e1306bba11` |
| Print | 16 | 142 | 120 | `655032fa1ab740955aa0d8e1d14235d23052f3b38031a3d78df5492d4819f356` |

### Executed checks

- The isolated image and read-only development mount loaded the frozen files from the app path.
  Two runs of each initializer preserved IDs. The second edition retained a custom color and Ukrainian label.
  Two runs of `python manage.py seed_wheel` produced 170 nodes, two versions and revision 2.
- `python manage.py test --noinput tea.features.wheels tea.test_history tea.test_tastings` passed 24 PostgreSQL tests.
  A synchronized race produced one winner. A forced snapshot error preserved the previous node, version count and head.
  Invalid parents, cycles, missing labels and changed node kinds failed validation.
- The admin tests covered stale edits, access, deletion restrictions, retirement and restoration.
  Anonymous reads preserved the wheel example, OPTIONS name, unknown version status, cache policy and historical output.
- The [test map](../../../../testing/backend/test_moves/refactor-backend-wheels.json) lists all seven relocated tests.
  A syntax comparison found all 29 original assertion calls in their mapped methods.
  A Python import scan found no old catalog or wheel imports. The deployment fixture imports resolved inside the candidate image.
- `npm ci --no-fund --no-audit` installed the locked dependencies.
  `npm run browser -- publication.spec.js` passed one test with no skips on the isolated mock stack at port 8763.
  The administrator changed and retired Lemon. The saved tasting and anonymous page retained the original version.
  The test restored Lemon. The helper removed the stack and data volume.
- `python3 testing/backend/verify.py` passed 44 harness tests and 48 Django tests without missing, skipped or duplicate cases.
  The original and candidate matched on 180 requests, 112 routes, 23 operations and ten model snapshots.
  The schema, all nine migrations, command discovery and migration dry run passed.
  All frozen seed and migration files matched `4e25840` byte for byte.
- Ruff lint and format checks passed on all 21 inspected backend files.
  `openspec validate refactor-backend-wheels --strict` passed.

### Remaining work

The source checks still found 58 boundary, 72 lint and eight formatting findings outside the wheel feature.
The tasting owner will move the two remaining root test files. The final integrator will move the two remaining admin classes.
The integrator owns removal of these nine obsolete entries from the shared allowance list.

| File under `backend/tea/` | Resolved findings |
| --- | --- |
| `admin.py` | Two REGISTRY findings for CatalogForm and CatalogAdmin, one W505 |
| `catalog.py` | APP_ROOT and W505 |
| `test_catalog.py` | APP_ROOT |
| `wheels.py` | APP_ROOT and DEFINITION |
| `management/commands/seed_wheel.py` | I001 |

Task 3.5 requires the integration owner to repeat the harness and deployment import checks on the combined revision.
The original scenario index alone does not establish full application coverage.

The combined collection, account and wheel revision also passed 19 auth, collection, docs, private list and save journeys on port 8767.
Publication used an independent fresh project on port 8766. The deployment fixture imports succeeded in a clean API job.
Original assertion comparison retained all 219 assertion calls across 38 tests, including the 19 tests moved so far.

## Integration

The coordinator reviewed worker c4f52d4 and tested the combined tree at 3ecb780.
The default backend command passed. The original reference remains unchanged.
The integrator removed resolved allowances. The combined report lists 119 original occurrences.

~~~text
PASS harness 44 tests.
PASS http 180 requests, 23 operations, 112 routes and 10 model snapshots match the original.
PASS migrations 9 application migrations.
PASS schema 23 operations.
PASS seed Two seeds, 170 stable IDs.
PASS tests 64 tests, 0 failed, 0 skipped, 0 missing, 0 duplicate IDs.
  1 passed (3.1s)
~~~
