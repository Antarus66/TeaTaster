# Collection membership verification

The wheels feature owns the editable collection tree, local presentation and publication. The vocabulary supplies identities. Tasting, history, sharing and export still use the issued UUIDs in the pinned publication. See the [reconciliation evidence](provenance.md) for all 422 source links, including the archive and edited draft controls.

## Design review

1. **Responsibility.** The source planner determines ownership before the migration writes anything. SourceTests checks root choices and ambiguous sources. ProvenanceTests checks that an edited Minimalist remains editable.
2. **Configuration.** The TeaRoom editor changes one placement or member. MembershipTests verifies that a local name and retirement survive a parent change and leave TeaWheel unchanged.
3. **Substitution.** The catalog projection and legacy inline names keep admin and translation callers working. CzechTests caught a moved source during reseeding. The corrected placement path passed the focused regression, full suite and historical client comparison.
4. **Consumer scope.** The current picker and historical readers query immutable publications. The order and Citrus tests still require three queries for current choices and one for the pinned read. Saved picks never depend on an editable position.
5. **Application boundary.** Admin changes lock the head and collections in order in one transaction. The publication service owns the fan-out. PopulatedUpgradeTests checks rollback on a failing final publication. MembershipTests checks deferred collisions and cross-collection parents.
6. **Single source.** The placement owns local order, parent and visibility. FamilyMembership owns the contextual link. SharedCatalogTests and repeat seeding verify that several wheels share a collection revision. The archive is immutable.
7. **Simplicity.** Family reuse needs one placement per collection with an optional draft. MembershipTests moves a draft in and out with the same IDs and labels. The installer compatibility names add no tables.

## Checks

The 0030 checkpoint passed 426 Django tests and 33 adapter-free tests. Both populated branch upgrades, original reads, exact replay, purges and restored read-only comparisons passed. The integrated normal and strict checks covered 115 harness tests, 181 historical HTTP requests and 27 schema operations. No automated findings or legacy exceptions remained.

On the combined implementation, a superuser submitted the complete TeaWheel layout and a family member position with CSRF checks enabled on a scratch database. Both saves persisted, passed immediate constraint checks and were rolled back after inspection. Staff restrictions, missing CSRF and a stale unpublished edit are covered by MembershipTests. The editor checks the layout as well as the publication number.

The [API results](contract-evidence.md) cover the five consumer groups. The [frontend report](../2027-01-01-deduplicate-sensory-descriptors/frontend-evidence.md) covers the shared design system, localized stories, source checks and gateway journeys. The [final upgrade](../2027-01-01-deduplicate-sensory-descriptors/implementation.md) repeats these controls with the canonical identity schema in place.
