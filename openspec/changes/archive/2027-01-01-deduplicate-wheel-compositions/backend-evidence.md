# Backend implementation and verification

The shared workspace started at `e08f7720d8d1c0e8c05e08b02a5944ef6ab7a602`.
The wheels feature owns the catalog. See [the data model](../../../architecture.md),
[the API contract](../../../../backend/PRIVATE_API.md#named-wheel-administration) and
[the recovery procedure](../../../../testing/backend/README.md#minimalist-publications).

## Installation and recovery

I restored a PostgreSQL dump of the six-wheel installation at
`0025_picker_order` into an isolated database, migrated through
`0028_named_wheels` and ran `seed_wheel` twice. I also migrated an
empty database and seeded it twice. The gateway returned Shino
publication 8 at revision 14 on the fresh installation. These IDs
describe the test data only.

| Installation | Preserved inline IDs | Shared stock IDs before illustrated promotion | Illustrated IDs |
| --- | --- | --- | --- |
| Empty database | 1–4 | 5–10 | 11–13 |
| Restored 0025 dump | 1–8 | 9–14 | 15–17 |

The restored catalog retained its default wheel ID 4, empty hidden
list and empty order preference. The reference editor pointed to
publication 10. The new Lotus publication was 11 at revision 6.
Shino used 15 sparse overrides. All other wheels used the shared
tree without overrides. The historic publications kept their inline
roots. `0026` introduces the initial room binding constraint. The
subsequent named-wheel migration replaces that constraint with the
approved reusable pairings.

The focused composition suite passed seven tests including the
populated conversion, rollback, reordered ID and pending edit controls.
The tests compare immutable publication digests and dates, the
144-aroma original, the 136 outer aromas in 60 grouped placements,
142 reference choices and the 48 shared UUIDs. The upgraded installation
uses one frozen revision per composition. The preflight compares
effective language values after approved translation imports.
An incomplete installation waits for translation review before
consolidation. The command rejects the obsolete pointer restore.

## Design review

| Question | Caller and evidence |
| --- | --- |
| Single responsibility | The seed command coordinates setup. Consolidation checks lineage, while the publisher validates and advances the consumer set. PopulatedUpgradeTests injects a failed final write. |
| Policy changes | `issue` and the management catalog use `types.ASSIGNMENTS`. NamedWheelsTests exercises permitted and forbidden pairs. |
| Substitution | WheelVersion exposes a projected root for either historical or shared storage. SharedCatalogTests checks the exact pinned tree before and after republication. |
| Narrow interfaces | The picker loads descriptors, and only the pinned read expands a tree. EditionTests checks three anonymous current-wheel queries. |
| Transport independence | Django forms parse transport fields. Publication and assignment services use model identities and revision tokens. NamedWheelsTests invokes both interfaces. |
| Single source | There is one placement per family and one shared tree per composition revision. SharedCatalogTests verifies counts and independence after reference edits. |
| Simplicity | Existing wheel IDs, catalog lock, admin page, grants and tasting receipts remain the coordination points. AvailabilityTests and the concurrent creation test exercise their boundaries. |

Backend model drift, Ruff formatting, lint, dependency boundaries,
principles and the 112-test harness were checked separately from
the integrated runtime checks. The integration record owns the full
compatibility, upgrade, API and gateway results. The local dump exercise
uses the disposable Compose role and does not demonstrate separated
deployment roles. No live database was modified.

The combined focused PostgreSQL run passed 91 wheel and tasting cases
before final guard and registration edits. A separate bilingual upgrade
rehearsal completed the deferred translation import for four versions
and 170 catalog rows. Repeating the import required zero writes.
The read probe then saw nine wheels with nine normalized name claims.

## Separated-role rehearsal

A second PostgreSQL 17 rehearsal used two temporary databases in the
isolated Compose project. The provisioner connected as the disposable
cluster owner. The database-name clauses in the role setup were scoped
to those temporary names. The exercise used `tea_migrate`, `tea_runtime`
and `tea_backup` with the application's role functions, migration job,
runtime privilege verifier and `deployment.snapshot.capture`. It
exercised the added wheel assertions from the managed role fixture
on all three connections. The standalone managed worker, hosted
database, cloud archive, DNS and live environment were outside this
local rehearsal. Both temporary databases and all three temporary
roles were removed afterward.

1. Restore the populated 0025 dump as the migration role and record
   the eight historical IDs, dates, roots, descriptors, revisions and
   premium fields. Migrate to 0028 and repeat the migration and seed
   job. All 17 wheel publications stayed stable across the repeat.
   The 9 wheel rows had 9 name claims, 2 compositions, 2 immutable
   composition revisions, 88 placements and 422 family links across
   the catalog including historical and reference families.
2. Check migration ownership and runtime grants. The application
   verifier passed. The backup login defaulted to read-only and
   lacked sequence usage and update. Even after switching to a
   read-write transaction it could not insert a wheel, modify a
   composition, delete a receipt, alter migration records or create
   a table. An interrupted reader grant update rolled back.
3. As the runtime login create a hidden Ink currents wheel on
   TeaWheel, save a premium tasting with a synthetic member grant and
   affirmative release decision, issue a share and edit the same wheel
   to use TeaRoom. The result was 10 wheels, 10 names, 19 immutable
   wheel publications, 2 operation receipts, 1 tasting and 1 share.
   The 2 shared revisions and 88 placements were unchanged.
4. Capture a consistent read-only inventory and archive as the backup
   login. Restore with the migration role in a second empty database.
   All table counts and 33 tea migration names matched. Run the
   migration and seed job twice. Confirm the new name, hidden state
   and revision 10 while an exact operation replay, the original
   owner receipt, private history and anonymous share still referred
   to revision 7. The anonymous wheel contained only revision and root.

| Compared SHA-256 values | Result |
| --- | --- |
| Original eight publication fields before and after upgrade and restore | `739a218989e5c5be921f712f9ac1d009ea804559a93630f536ff139bc55ed2ca` |
| Source and restored snapshot inventory | `217e11440d5f48c6433978b74f26efc9b8f57da7841a6cb22996b8cca56d177d` |
| Ordered source and restored catalog, names, operation receipts, head, identities, tasting, picks and share | `fa67d16c00e0d8601f79c997b8f43eb67ce869c62b9f170ba106ec890330dbe0` |

No grant exceptions or production permission changes were necessary.
The final integrated backend verification reported 415 tests and 33
tests without historical adapters, with no failures or skips. The
upgrade probe passed both historical paths, grants, retries and rollback.

## Cross-composition placement regression

A later integrated run exposed an intermittent setup error in the
family-reuse test. Its first matching nested aroma could come from
either collection. The populated fixture contained 56 candidates at
position zero, including 12 in TeaRoom. Their random UUIDs broke the
tie. The test now obtains the unique TeaWheel membership of Lemon and
uses its original parent for the replacement subgroup.

The publisher already scoped membership queries to the requested
collection. A new negative test verifies that model validation rejects
a TeaRoom parent on a TeaWheel subgroup. It then bypasses model
validation in an isolated transaction and proves that publication
rejects the incomplete hierarchy with every current wheel pointer
unchanged. No application behavior changed. All 11 catalog edition
tests passed. The two affected tests also passed together on four
fresh test databases with shuffle seeds 11, 22, 33 and 44.

The final rerun of `python3 testing/backend/verify.py` from the
repository root passed every stage. It ran 415 tests, 33 additional
tests without historical adapters and 112 harness tests, with zero
failures, skips, missing cases or duplicate IDs. It checked 181
historical requests, 139 routes, 17 v2 resources, 33 migrations and
27 schema operations. Both seed runs retained all 341 catalog IDs.
`python3 testing/backend/upgrade.py` passed on the same corrected
source, including review of 170 translated rows, repeated import,
historical reads, exact replay and read-only recovery.
