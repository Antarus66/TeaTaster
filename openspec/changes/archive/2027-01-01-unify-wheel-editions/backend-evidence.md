# Illustrated wheel backend

See [the installation evidence and design review](../2027-01-01-deduplicate-wheel-compositions/backend-evidence.md)
and [the complete rendering matrix](../../../../backend/PRIVATE_API.md#named-wheel-administration).

On the six-wheel PostgreSQL fixture from `0025_picker_order`, historical
publications occupied IDs 1–8. Revision 6 is reserved for the grouped
Lotus artwork. Migration `0027_illustrated_editions` promoted the three
sample slots on the same TeaWheel revision as Glazed Cup.

| Original slot | Stable key | Artwork | Public revision | Tier |
| --- | --- | --- | --- | --- |
| brush | ink-currents | 1 | 7 | Premium |
| ripple | ripple-pools | 1 | 8 | Premium |
| folds | mountain-fan | 1 | 9 | Premium |

A promotion acquires the head and composition locks, verifies reserved
keys and revisions and replaces hidden sample names with wheel IDs.
The premium preference keeps string IDs in its original order.
The populated upgrade tests cover hidden slots, a custom preference,
a conflicting key, a failure after the final publication and two
repeat runs. The clean installation retains an empty preference.
Modern offers carry publication IDs and an empty preview list.
Availability uses the existing protected endpoint and CSRF controls.

The service checks the issuer, shared composition identity, descriptor,
tier and revision before accepting a new publication. Tasting retries
check the original owner receipt before applying the release and grant
requirements. Public results project only revision and root. Keep
compatible readers and hide the affected offer during forward recovery.
See [the operating procedure](../../../../testing/backend/README.md#minimalist-publications)
for the distinction between historical snapshots and editable placements.

The [separated-role cutover and recovery](../2027-01-01-deduplicate-wheel-compositions/backend-evidence.md#separated-role-rehearsal)
passed on a populated PostgreSQL 17 database. Before the extra named
wheel was created, the migration, runtime and backup roles each saw
eight TeaWheel bindings, one TeaRoom binding, 60 TeaWheel placements
and two shared revisions. The archived premium tasting kept its Ink
currents revision 7 after the named wheel switched to revision 10.
The restored share disclosed no private assignment data.
