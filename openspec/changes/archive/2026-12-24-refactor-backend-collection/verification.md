# Collection verification

The branch `codex/tt26b9/collection` started at the passing preparation revision `f4dd86a`.
The worker tested `b991cc7` against the original backend at `4e25840`.

## Tests and evidence

- The focused Django run passed all 16 tests in `tea.features.collection.tests` and `tea.tests.test_private_api` on isolated PostgreSQL.
- The [test map](../../../../testing/backend/test_moves/refactor-backend-collection.json) moves four tests to `tea.features.collection.tests.test_api.TeaTests`.
  The original and current `TeaTests` classes have identical Python syntax trees.
- `TeaSerializerTests` covers strict fields, type lookup, blank names, optional producer, year bounds and archive omission.
  The original inline request still uses `TeaFieldsRequest`. Only the update accepts `archive`.
- `TeaTests` and `CollectionAccessTests` cover type administration, ordering, owner assignment, access, restricted methods, restoration and private headers.
  `PrivateAPI.test_collection_contract` covers 100 and 101 equal names, both scopes, foreign cursors and missing boundaries.
- `CollectionReferenceTests` rejects server fields on inline saves. It checks five past results after a correction and archive.
  Anonymous reads retain the public fields. A new save with the archived tea fails without a sixth result.
- With Node 24, `npm ci --no-fund --no-audit` installed the locked browser dependencies.
  The mock gateway project `tt26b9coll` used port 8761.
  `npm run browser -- collection.spec.js privateLists.spec.js save.spec.js` passed all 10 journeys.
  Cleanup removed the project and its volume.
- `python3 testing/backend/verify.py` passed 44 harness tests and 52 Django tests.
  No test failed, skipped, disappeared or ran twice.
  All 180 requests, 23 operations, 112 routes, 10 model snapshots and the full schema matched.
  The comparison includes OPTIONS metadata. All nine migrations matched. Two seed runs retained 170 identifiers.
- `openspec validate refactor-backend-collection --strict` passed. The scenario inventory alone cannot prove application coverage.
  Final integration owns the full scenario review.

## Source findings

The strict source report found no new violations. All collection files passed the placement, lint and format checks.
The branch retains 134 unrelated findings. The integrator owns removal of 13 obsolete occurrences.

| Removed path | Obsolete occurrences |
| --- | --- |
| `backend/tea/teas.py` | One APP_ROOT and five DEFINITION |
| `backend/tea/test_teas.py` | One APP_ROOT, five E501 and one format |

The worker left the reference, shared models, admin registration, migrations and frontend intact.
The coordinator must repeat the harness and affected consumer tests after the merge.

## Integration

The coordinator reviewed worker 8621921 and tested the combined tree at 4893a1c.
The default backend command passed. The original reference remains unchanged.
The integrator removed resolved allowances. The combined report lists 134 original occurrences.

~~~text
PASS harness 44 tests.
PASS http 180 requests, 23 operations, 112 routes and 10 model snapshots match the original.
PASS migrations 9 application migrations.
PASS schema 23 operations.
PASS seed Two seeds, 170 stable IDs.
PASS tests 52 tests, 0 failed, 0 skipped, 0 missing, 0 duplicate IDs.
  10 passed (17.0s)
~~~
