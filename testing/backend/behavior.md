# Backend behavior checks

Use the [verification environment](README.md) at the repository root.
Run the isolated settings tests separately from the Django suite.

```sh
PYTHONPATH=testing/backend python3 -m unittest discover -s testing/backend/tests -p test_configuration.py -v
```

Each job runs in a new interpreter with an explicit synthetic environment.
The fixture substitutes mounted credential reads and blocks opening environment
and secret files. The child reports only differing setting names and check
results. `mutated` identifies changes during import. `shared` identifies later
job mutations that reach the base through a shared object.

Use a disposable PostgreSQL project for the feature and integration tests.
The accounts suite intercepts provider requests and supplies synthetic profile
data. It requires no OAuth credentials or live provider.

```sh
PYTHONPATH=testing/backend python3 - <<'PY'
from pathlib import Path
from compatibility import fresh_stack

with fresh_stack(Path.cwd()) as stack:
    print(stack.manage(
        "test",
        "tea.features.accounts",
        "tea.features.tastings",
        "tea.features.sharing",
        "tea.tests.test_result_contracts",
        "tea.tests.test_contention",
        "--noinput",
    ))
PY
```

- `ProviderInventoryTests` checks the three supported providers independently
  and removes one from the login list as a negative control. `CallbackTests`
  builds fresh routes for each callback mode. Compare the authorization URL
  with the outgoing token request and check the returning identity.
  `ProviderTests` also covers missing credential fields and return paths.
- `ResultContracts` prepares saved data and authenticates before counting SQL.
  Each owner and public result requires three reads and zero additional
  queries during serialization. Omitting pick prefetch on five groups must
  trip that assertion. The rating check counts the row lock as a read and
  counts the rating update separately. The one, five and twenty group runs
  must have equal read counts, at most four, with a single batched pick read.
- `ReplayTests`, `ServiceTests`, `RevocationTests`, `SharingContractTests` and
  `TastingMoveTests` cover error precedence, retries, rollback and grant state.
  `ContentionTests` keeps the first transaction open until PostgreSQL reports
  the other connection waiting on it. A timeout fails the test.

Run both root verification modes for acceptance. Keep unexpected failures
visible and inspect diagnostics locally without copying raw logs or tokens.

## Minimalist publication review

Reviewed the wheels feature at `0afaa21`. Run the [two backend modes and
populated upgrade](README.md#minimalist-publications). Only the management
command performs stock upgrades or restoration. Existing administrative
permissions still govern composition edits, publication and default changes.
There is no new HTTP write or permission. No new exception or skip applies.

| Design question | Decision and evidence |
| --- | --- |
| Responsibility | `seed_wheel` delegates the successor to `seeding.flowing.update_minimalist`. The first run exposed LAYER on the new top-level module. Moving it under the seeding package restored boundary checks and retained the migration's public import. |
| Configuration | The original fixture supplies labels and identity. The ordered successor fixture supplies the groupings and colors. `wheel_contract.flowing_tree` checks both fixture digests and each published node. |
| Compatibility | `review_minimalist_upgrade` keeps a pending draft, history and grant through the change. It asserts exact private replay and anonymous read, rejects Lychee on the successor, and preserves both publications on rollback. |
| Interface size | `queries.free_editions` fetches revision with the existing descriptors. `EditionTests` checks three current-read queries. The sharing projection retains only revision and root. |
| Transport independence | `publish_wheel` uses domain validation and locks Head then Wheel in the transaction. `CompetingPublicationTests` exercises simultaneous updates and an editor holding the head lock. |
| Shared policy | `WheelVersion.selectable` and the editable wheel use `validators.supports_artwork`. `FlowingTests` checks mismatched versions, style and key, malformed nesting, hidden options and premium protection. |
| Simplicity | Existing ordered membership rows support both hierarchies. `FlowingTests` verifies shared rows survive the update and partial writes roll back, so no additional tables or destructive migration are needed. |

## Wheel names and production availability

The wheels feature owns the name mapping and the offer list. The stock
`minimal` key displays Glazed Cup and `room` displays Tea Room. The original
metadata remains in frozen snapshots. Compatibility tests use the published
labels while exercising historical IDs. No migration, new permission,
exception or test skip is required.

| Review | Decision and evidence |
| --- | --- |
| Responsibility | The seed command calls `refresh_offers` with the Head lock inside its transaction. Mutable stock names change only when their original labels match. |
| Configuration | The production settings exclude the room key. The local settings permit all three free keys. The release flag still controls the picker independently. |
| Compatibility | `test_original_label_is_corrected_without_rewriting_history` checks repeated initialization, the pinned read and the unchanged stored version. The Glazed Cup test checks both generations and a custom title. |
| Interface | `display_edition` supplies the serializer and free options. The administrator receives the existing artwork version for the thumbnail. No private field enters public results. |
| Transport | Both administrator entry points use the same locked availability and default operations. Only the existing authenticated superuser control can change those settings. |
| Shared policy | Free offers and administrator choices omit excluded keys. The default action rejects them independently. Existing version reads and eligibility for pinned drafts retain the same rules. |
| Simplicity | A previous excluded default moves to the visible Glazed Cup or another enabled free option during seeding. An empty eligible list aborts the transaction. No snapshots are deleted. |

## Citrus publication

`tea.features.wheels` owns the free Citrus edition. The management command
prepares a hidden choice. Owners, public viewers and administrators retain
their existing access rules. The inspector and gallery share the same
descriptor. There is no new HTTP resource, role or verification exemption.

| Review | Decision and evidence |
| --- | --- |
| Responsibility | `seed_wheel` invokes `initialize_citrus` after the existing updates. `CitrusTests` checks repeated initialization after administrative edits and publication. |
| Configuration | The Citrus seed freezes labels, colors and ordered seed keys. `wheel_contract.citrus_tree` independently reconstructs them from the two earlier reviewed fixtures with Citrus family IDs. |
| Compatibility | `WheelAdmissionTests` saves explicit and unset intensities, changes the default and publication, then checks owner isolation, exact replay and the anonymous response. The upgrade probe checks older grants and a pending draft. |
| Interface | `CitrusTests` checks three current-read queries and one pinned-read query. Sharing exposes only the revision and root of the wheel. The superuser form uses the existing permissions and CSRF checks. |
| Transport independence | The seed, publisher and visibility service share the Head lock. `ConcurrentCitrusTests` runs two initializers. A simulated failure in the last visibility write rolls back all new rows and the publication. |
| Shared policy | Publication, offer eligibility and pinned reads use the same artwork rules. Relevant tests reject reserved key, style and revision collisions, premium status, invalid tree depth, retired or missing identities and missing translations. |
| Simplicity | Existing ordered membership rows and per-family label aliases preserve shared aroma UUIDs without rewriting other editions. The migration adds a choice and guards against dropping availability after Citrus publication. `merge_upgrade.py` checks both populated migration paths. |
