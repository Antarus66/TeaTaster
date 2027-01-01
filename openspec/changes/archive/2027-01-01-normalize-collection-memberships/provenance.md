# Membership reconciliation evidence

## Rehearse on a restored database

Stop writers, retain the matched code and backup, and migrate a disposable
restore to `0029_sensory_vocabulary`. From the Django environment run

```sh
python manage.py audit_memberships
```

The command uses the historical model state in a read-only PostgreSQL
transaction. It refuses to inspect a different migration level. Keep the
result with the backup. The disposition hash covers the source member IDs,
descriptor and family identities, positions, local labels, styles, retirement
flags and destinations in this database. UUIDs vary between installations.

The [reconciliation code](../../../../backend/tea/features/wheels/seeding/reconciliation.py)
uses the same plan under the migration's source locks. It resolves parents
within their collection, checks collisions across categories and leaves,
and reads back all placement and member fields before archiving anything.
It compares the archive with its pre-write plan. Conflicting parents or
slots, a contradictory reference link, or legacy wheel groups alongside
active publications stop conversion. Resolve the identified source on a
restored copy before retrying.

## Establish Minimalist provenance

Only the entire unassigned source of the original Minimalist edition is
eligible. Require all of the following together.

1. Match the 16 original families and 144 members to the versioned
   [Minimalist seed](../../../../backend/tea/migrations/fixtures/minimalist.json). Check their
   exact stable keys, seed identifiers, order, local styles, availability and
   effective English, Ukrainian and Czech labels.
2. Verify the sparse overrides. Fresh seeds store differences. Older
   installations supplied Czech on every shared note, including equal
   values. A partial set of redundant overrides does not prove either origin.
3. Match the entire ordered tree, including family and descriptor UUIDs,
   against a frozen revision 1 Minimalist publication with artwork version 1.
   Apply reviewed language supplements only where the publication omitted
   that language. Require an active TeaWheel before retiring the old source.
4. Save the original IDs, stable keys, relationships, exact override objects,
   ordering, styles and matching publication IDs in the versioned
   `minimalist-v1` archive. Store a SHA-256 digest of the sorted UTF-8 JSON.
   Only these verified draft links and placements leave the editable tables.
   The original vocabulary and publications remain available.

Any edit that fails this comparison leaves the whole set as editable drafts.
An interrupted installation keeps its original wheel group relationships in
staging until consolidation validates the editions.

## Observed controls

| Disposable source | Outcome |
| --- | --- |
| Restored 0029 with two current compositions | All 422 source links accounted for. TeaRoom kept 28 placements and 142 links. TeaWheel kept 60 and 136. Together they reference 230 distinct descriptors. The other 144 links matched versions 4 and 7 on this restore. |
| Same restore with a custom alias, an extra draft, a direct root leaf, a retired empty branch and one pruned retired leaf | The migrated database kept both custom labels, 17 drafts with 145 links, 30 TeaRoom placements with 143 links, and 60 TeaWheel placements with 136 links. No archive was created. |
| Interrupted installation before Czech review | The preview accounted for 132 staged wheel groups, 142 TeaRoom links and 280 draft links. All 422 original link IDs and local labels matched the physical 0030 rows before consolidation. |
| Conflicting reference position | The read-only plan rejected the link. |

The [upgrade check](../../../../testing/backend/upgrade.py) takes an independent
snapshot of the original tables, verifies that preview leaves it unchanged,
then compares the original links with physical placements and members.
After consolidation it checks the retained source IDs, archived records and
the replacement grouped edition against the reviewed artwork fixture.
On seven independent copies of the post-review result, the check rejected
a missing dormant member, a duplicate ID and changes to a local label, ring,
key, placement position or descriptor UUID. In each trial the published
trees stayed unchanged and the archive digest was recomputed.
The [focused tests](../../../../backend/tea/features/wheels/tests/test_reconciliation.py)
cover pruned and root choices, repeated use, ambiguous ownership, exact keys,
changed order and aliases, and a lookalike with unrelated UUIDs.
