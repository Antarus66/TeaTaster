# Preparation evidence

Base `89c4161` on `refactor/backend-features`. The branch `codex/tt26b9/prepare` used the same original backend as `4e25840`.
The original default report matched the clean harness run. Strict mode identified the 212 recorded occurrences.

- `6a0d2f1` compared isolated original installations. Hash order caused a difference in the Allow header. The probe now fixes Python hash order in both jobs. The complete transcript then matched. Controlled response, cookie, header, OPTIONS, storage and incomplete comparison fixtures failed as intended.
- `fd87016` extracted the owner, cursor and serializer interfaces. All 39 Django tests passed. The first placement check treated the features initializer as a layer. The corrected rule and regression fixture in `f6eabf6` recognize the package. No allowance was added.
- `cc8ce75` moved the eight original tests listed in the preparation map. The original assertions remain. Fixture loading, pending migrations, database errors, route names, input shapes and fresh startup have direct tests.
- `python3 testing/backend/verify.py` passed 44 harness and 43 Django tests. No tests failed or skipped. The schema, all 180 requests, 112 routes, 23 operations, 10 model snapshots, nine migrations and both seed runs matched. The report identified 65 obsolete and 147 remaining legacy occurrences.
- The base gateway served readiness, schema, Swagger and ReDoc. Its API image excluded mock_wsgi. The mock gateway passed all nine auth and docs journeys on port 8757. The base used 8758. Both projects removed their volumes.

The deployment fixture change only redirects imports. Production settings, credentials and release evidence remain under deployment ownership.

## Integration

Worker tip 23fe54c merged at 707ee38 after review. The combined command passed 44 harness tests,
43 Django tests and the complete HTTP, schema, migration and seed checks. No skips.
All nine authentication and documentation journeys passed again on port 8759.
Only the 65 obsolete legacy records were removed. The 147 remaining findings match the original.
The existing mock stack on port 8736 lost its file mount during live reload.
Restarting the same API container restored readiness. The volume stayed in place.

Branch all three workers from the coordinator's acceptance commit directly after 707ee38.
Accounts owns identity and adapter settings. Collection owns teas and their tests.
Wheels owns the catalog and its import sites. The three feature URL files have independent owners.
Only the integrator can change legacy entries.
