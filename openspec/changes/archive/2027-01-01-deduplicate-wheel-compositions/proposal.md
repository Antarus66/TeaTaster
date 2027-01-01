# Store TeaWheel and TeaRoom once

## Why

Glazed Cup, Cloudy Mountains, Citrus and Shino have the same 136 aromas in the same order and groups, but the catalog maintains three sets of family records. Lotus folio still follows Tea Room edits, so a change to the reference catalog also changes a different wheel.

## What Changes

- Give the two compositions the exact names `TeaWheel` and `TeaRoom`. Store the editable membership and order once per composition. Store each frozen composition revision once and let wheel publications reference it.
- Reserve `TeaRoom` for Tea Room (key `room`). Keep its stock 120 aromas, 10 taste and texture choices and 12 character choices. Keep all existing wheel display names and keys.
- Use `TeaWheel` for **every other wheel**, including hidden, premium and future editions. Reuse the verified 16 families, 44 subgroups and 136 aroma identities from Glazed Cup. Preserve design-specific captions, colors and artwork separately.
- **BREAKING for new Lotus folio selections.** Publish a new Lotus folio on `TeaWheel`. Its old inner rings belong to its earlier publications. An explicit switch reconciles choices by stable ID with the existing removal notice and undo. A refresh never switches a draft.
- Keep all previous publications, retries, results, shares, translations, grants, visibility, order and administrator defaults. Stop automatic Lotus publication from the Tea Room editor. Detect local differences before consolidation and report conflicts without overwriting them.
- Use the common binding for new edition previews. Ink currents, Ripple pools and Mountain fan must use `TeaWheel` when published. Turning temporary styles into selectable editions, moving frontend folders and building the selected Storybook catalog are separate work. This change adds no screen, layout, picker action or additional offer.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `wheel-catalog` owns the two compositions, exclusive binding, shared publication, upgrade and historical read guarantees.
- `tasting-wheel` distinguishes current Lotus folio from historical Tea Room-based editions and preserves selections across designs.
- `tasting-styles` requires edition previews to use the correct composition while preserving locked sample isolation.

## Impact

**Backend.** The wheels feature in `backend/tea/features/wheels/` owns catalog operations, administration, seed paths, snapshots, version reads and migrations under `backend/tea/migrations/`. Tastings consumes versioned choices for validation, history and detail. Sharing consumes only public wheel fields. The Django app and route names stay stable.

**Frontend.** Pure publication validation belongs in `frontend/src/shared/models/wheel/`. The design system supplies the existing wheel and profile renderers and fixed previews. Tasting owns draft switching. History, review and sharing read pinned publications. Verify current and prior editions in permanent Storybook stories. Keep the separately selected B · Reading pane, revision 1 (`pages-prototypes-wheel-catalog--b`), intact for its own catalog change.

**Contracts.** Preserve v2 response shapes and verify the semantics of GET `/api/v2/wheels/current/`, GET `/api/v2/wheels/{id}/`, GET and POST `/api/v2/tastings/`, GET `/api/v2/tastings/{id}/` and GET `/api/v2/public/tastings/{token}/`. Run strict real requests through `npm run api:verify` for each affected feature after regeneration and before completion.

**Parallel implementation.** No prerequisite change is open. This change owns composition persistence and Lotus compatibility. Catalog inventory and independent test examples can proceed together. Agree the revision contract before client work. Serialize migration, seed and shared model edits with any future edition work. Coordinate generated files with `complete-production-authentication` and `verify-public-launch-readiness`. The deployment changes `harden-production-deployment`, `deploy-lightsail-neon` and `bind-private-deployment-services` own role grants and restore tooling. Rehearse their migration and reseed sequence on the integrated revision. This proposal authorizes no deployment.
