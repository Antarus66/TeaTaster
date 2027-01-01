# Give sensory descriptors and families their own identities

## Why

A selectable choice and a category share the same database table today. The one-column Aroma and Family tables distinguish them for some callers, yet a saved pick can still reference a category at the database level.

## What Changes

- Make `SensoryDescriptor` the owner of each selectable meaning, including aroma, taste, texture and character. Give `Family` its own names and identity. Retain the UUIDs, stable keys, localized labels, retirement state and source data of both.
- **BREAKING for internal ORM and SQL callers.** Retire the writable `CatalogNode` table and the two marker definitions. Make picks and ordered family links reference descriptors directly. Constrain these references in PostgreSQL.
- Keep this conversion one-to-one. Preserve the existing editor, seed and translation commands, publication behavior, saved observations and all published versions. Keep the current placement inputs through the [next change](../2027-01-01-normalize-collection-memberships/proposal.md). Reserve meaning comparisons for [the final change](../2027-01-01-deduplicate-sensory-descriptors/proposal.md).

## Capabilities

### New Capabilities

- `sensory-vocabulary` defines durable, typed meanings and independent category identities across editable and historical catalogs.

### Modified Capabilities

- `tasting-storage` requires a descriptor reference for every stored pick, in addition to checking the chosen publication.

## Impact

`backend/tea/features/wheels/` owns vocabulary, seed, translation, administration and snapshot adapters. `backend/tea/features/tastings/` owns Pick, submission and history. Sharing and accounts/data consume the same original observations. No UI, HTTP shape, design registry or permission change is proposed.

Verify the existing v2 GETs for `wheels/current/`, `wheels/{id}/`, `tastings/`, `tastings/{id}/` and `public/tastings/{token}/`, POST `tastings/` and account export with strict real requests in `npm run api:verify`. Preserve the picker, draft, history, sharing and export contracts, including private and public field boundaries.

**Parallel implementation.** First require [manage-named-wheels](../2027-01-01-manage-named-wheels/integration.md) through migration 0028 with compatible assignments and immutable publications verified. Its prerequisites are the shared compositions, frontend registry, unified editions and design catalog. This change owns the first new `tea/migrations/` sequence, model discovery, admin compatibility and `testing/backend/` projections. Serialize these with any fixes to `deduplicate-wheel-compositions`, `unify-wheel-editions` or `manage-named-wheels`, then hand off to `normalize-collection-memberships`. Independent fixture and classification reviews can start immediately. Coordinate database role tests with `harden-production-deployment` and recovery evidence with `deploy-lightsail-neon`. Deployment remains with those changes.
