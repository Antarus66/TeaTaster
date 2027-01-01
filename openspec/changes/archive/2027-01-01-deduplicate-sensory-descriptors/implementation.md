# Descriptor identity and migration verification

The three changes were applied in order. The [vocabulary split](../2027-01-01-separate-sensory-vocabulary/implementation.md) introduced typed identities. The [membership upgrade](../2027-01-01-normalize-collection-memberships/implementation.md) separated occurrences from identities. The final change added reviewed equivalence and preserved issued UUIDs. The [squashed migration](../../../../backend/tea/migrations/0018_squashed_0031_wheel_catalog.py) followed the working historical upgrade.

## Local result

Writers were stopped for a PostgreSQL backup and cutover from 0028. The original migrations ran through 0031. Two seed runs and a subsequent run of the rebuilt Compose job preserved the sorted row fingerprints of 341 catalog entries, nine wheels, two collections, two collection revisions, 20 wheel publications, four translation supplements, the picker settings, three teas, six tastings and 81 picks. Django recognized the replacement and reported no pending migrations. The readiness probe and current wheel request succeeded. A separate restore of the cutover backup reproduced all ten fingerprints and the complete audit after migration with the replacement in place.

| Inventory | Count |
| --- | ---: |
| TeaWheel choices | 136 |
| TeaRoom choices | 142 |
| IDs shared across the two collections | 48 |
| Distinct active choices | 230 |
| Additional historical choices | 7 |
| Physical and canonical descriptors | 237 each |
| Applied decisions and aliases | 0 |
| Pairs awaiting review | 4 |

The repeat audit was identical. It found Lime (fruit and mineral), Muscat and Nutmeg, Skin and Leather, and Raw ground and Damp soil. Sandal and Sandalwood are captions for one UUID. Only synthetic decisions ran in disposable databases. Follow the [review procedure](../../../../backend/DESCRIPTOR_REVIEW.md) for a separate, approved batch.

## Design review

1. **Responsibility.** The command coordinates the wheels inventory and a tasting-owned aggregate. AuditTests checks determinism, normalization and alternate captions. ReviewTests checks private cross-group collisions without exposing owner or tasting IDs.
2. **Configuration.** Reviewers choose a survivor, distinguish meanings or defer in a manifest. ReviewTests rejects missing approval, stale evidence, incompatible types and decisions that contradict an existing distinction.
3. **Substitution.** Existing memberships keep their source UUID and local labels. AliasWriterTests verifies reordered, replaced and new links. The strict gateway used a synthetic Lemon merge, replayed a save and rejected the unissued survivor with 400.
4. **Consumer scope.** The picker still uses three queries and the pinned read one in the legacy checks. On the stock audit the inventory used 14 queries, the read-only command 17 and a dry run 20. The sharing and export cases verify original measurements and field allowlists. No new public fields, endpoints, permissions, cache entries or callbacks were introduced.
5. **Application boundary.** The private command injects aggregate reads. Apply locks the catalog head, collections, wheels, placements, memberships, families and descriptors in order inside a transaction. ConcurrentReviewTests checks retries and an old draft. ReviewTests injects a final-write failure and checks complete rollback. The role rehearsal checks grant rollback and reader isolation.
6. **Single source.** Exact keys and prior UUIDs resolve to a direct canonical target for assignments. The ledger records each reviewed change. AliasWriterTests checks duplicate prevention, old seeds, keyless review bindings and attempts to reopen an alias. Published identity alone governs access, switching and intensity.
7. **Simplicity.** A nullable self-reference and an optional original occurrence reference keep existing publications and picks intact. ReviewTests checks direct redirects, lossless compensation and refusal after dependent decisions or edits. No mutable duplicate publication tree is required.

## Installation and recovery

The [upgrade check](../../../../testing/backend/squash_probe.py) compared direct installation with partial and populated histories. The Django states matched. PostgreSQL definitions matched for 171 columns, 114 constraints, 96 indexes, 12 triggers with their functions and one catalog view. The empty path omitted the three obsolete tables. Independent interruption probes recovered on both fresh and populated installations. Destructive downgrade was refused. The populated upgrade exercised both pre-catalog branches, a restored read-only database, previous-client behavior, purges and receipt replay. See the [operator instructions](../../../../testing/backend/README.md#install-or-upgrade-the-wheel-catalog).

Fresh seeding twice produced the same descriptor keys, types, localized labels, retirement state, ordered collection trees, design settings and projected wheels as the local upgrade after normalizing generated UUIDs by seed. The local picker retained Citrus, one hidden wheel and its custom order. Fresh installations retain the Shino default and stock availability.

## Integrated checks

Both backend verification modes passed with zero findings and no legacy exceptions. The suite covered 115 harness tests, 453 Django tests, 33 additional checks without historical adapters, 181 historical HTTP requests and 27 schema operations. No tests were skipped. The managed database role check and populated upgrade also passed. Earlier runs exposed a slow seed with empty PostgreSQL statistics. The installer now refreshes statistics once and avoids a redundant join. The complete checks ran again after the fix.

The [strict API reports](contract-evidence.md) cover the unsquashed and squashed builds. Both used the same schema and generated input, with 394 cases including 210 denials of retired methods. The [frontend report](frontend-evidence.md) records the affected stories, languages, admin flows, shared validation and gateway journeys. Concurrent edits outside this change invalidated a whole-checkout API fingerprint during verification. The recorded squashed run used a frozen copy of the integrated checkout.

The final repeat used a separate development gateway built from the same frozen source. Generation, checking, unit tests and strict requests passed with identical source, input, case results and retired-route checks. The wheel migration files and wheel feature matched the shared workspace. The independent history-profile work subsequently changed the live development schema. At handoff its `ProfileFace.drawing` had `nullable` and `allOf` without `type`. The shared checkout's `npm run api:check` failed to compile the `GET /api/v2/tastings/` response. That concurrent contract needs a separate verification before releasing the entire checkout.
