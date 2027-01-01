# Give each collection its own family placements and members

## Why

Today a family can be placed only once across all collections. Its members belong to the family globally, and the TeaRoom editor rebuilds some of those links from a second hierarchy. Reusing the same family could change the wrong collection.

## What Changes

- Place the same family in both `TeaWheel` and `TeaRoom` with independent parents, positions, colors, rings and members. Keep one shared structure per collection regardless of how many named wheels use it.
- **BREAKING for internal ORM and SQL callers.** Replace family-wide `FamilyAroma` rows with `FamilyMembership` rows under a placement. Remove the remaining global tree fields and legacy per-wheel group writes after reconciliation.
- Preserve contextual labels and artwork, editable unpublished work, hidden and retired branches, and the unplaced Minimalist source. Keep earlier snapshots and review records intact. No additional live collection or semantic merge.
- Keep automatic TeaRoom publication, explicit TeaWheel publication and the protected admin workflow. Preserve all compatible design assignments, including custom wheels.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `wheel-catalog` requires independent placement and membership in each collection, with lossless preservation of unplaced material and isolated edits.

## Impact

`backend/tea/features/wheels/` owns hierarchy, assembly, publication, admin, translation and seed adapters. Tastings, accounts/data and sharing read pinned projections. No screen, route, payload, compatibility matrix or design system change is proposed.

Verify the existing v2 GETs for `wheels/current/`, `wheels/{id}/`, `tastings/`, `tastings/{id}/` and `public/tastings/{token}/`, POST `tastings/` and account export with strict real requests in `npm run api:verify`. Preserve the picker, draft, history, sharing and export contracts, including private and public field boundaries.

**Parallel implementation.** Require [separate-sensory-vocabulary](../2027-01-01-separate-sensory-vocabulary/proposal.md) with direct descriptor references and a verified one-to-one upgrade. Independent audits of old Minimalist rows and publication fixtures can run earlier. This change then owns `tea/migrations/`, wheel models, snapshots, services, admin, seeders and the next `testing/backend/` projection. Serialize edits to those paths with the first change and [deduplicate-sensory-descriptors](../2027-01-01-deduplicate-sensory-descriptors/proposal.md). Follow the final assignment rules in `manage-named-wheels`. The rendering work in `add-sea-of-mist-profiles` and `trace-consecutive-aromas-in-3d` can consume unchanged pinned IDs and pigments independently. Coordinate recovery tests with `deploy-lightsail-neon`.
