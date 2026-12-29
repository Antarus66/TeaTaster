# Manage named wheels in website administration

## Why

Administrators need to name a wheel and choose its design and sensory collection independently. The current website shortcut opens a separate document whose return link goes to the Django wheel list, leaving no direct path back to tastings.

## What Changes

- Adopt **A + B · Named wheels**, revision 2, [`pages-prototypes-wheel-builder--named`](http://127.0.0.1:6024/?path=/story/pages-prototypes-wheel-builder--named). The [editing table](evidence/edit-1440.png) has one row per named wheel with design and collection selectors and a preview. **New wheel** opens the [creation form](evidence/create-1440.png). Keep the [phone table](evidence/edit-390.png), [phone form](evidence/create-390.png), website header and Back to tastings link.
- Store each named wheel in the database with a stable identity. A collection here means the existing shared composition, `TeaWheel` or `TeaRoom`. Any number of distinct names can use the same compatible pair. Only a conflicting name, invalid input or a policy violation prevents creation. A new wheel starts hidden and can be enabled in the existing availability controls.
- **BREAKING for catalog assumptions.** The nine standard wheels and their eight-to-one assignment remain the initial setup. Allow administrators to change an individual wheel, including an existing one. Remove the permanent one-design-per-offer and Tea Room-only composition restrictions after the four preceding changes. Keep both shared compositions, all previous publications, stable keys, default protections, access checks and production exclusions.
- Verify compatibility across the wheel, 2D and 3D views. Save a new immutable publication for a changed wheel. Retain the original identity, measurements and artwork of historical drafts, results and shares. Keep one Storybook row per design even when many named wheels use it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `wheel-catalog` defines database-backed creation, independent editing, compatibility, shared publication, access and concurrent saves.
- `frontend-compatibility` adds normal website navigation and the selected administration workflow on desktop and phone.
- `tasting-styles` identifies each offer by its wheel and resolves previews and access from the assigned publication.
- `tasting-wheel` preserves correct switching and rendering when named wheels reuse a design or change collection.
- `tasting-storage` preserves each named publication across saves, retries and private and shared reads.
- `component-catalog` covers the permanent administration stories and design-level grouping.

## Impact

**Backend.** The wheels feature in `backend/tea/features/wheels/` owns management forms, authorization, compatibility, publication, the migration under `backend/tea/migrations/` and seed reconciliation. Tastings and sharing consume pinned versions. Keep the protected Django document, CSRF and existing administration URL. No public catalog write API.

**Frontend.** Shell and account own the reusable site header and administration adapter. The design system supplies the shared controls, typed wheel registry and production examples. Pure wheel validation serves tasting, history, review and sharing. Preserve the existing picker, visibility, section order and default controls.

**Contracts.** Test the protected form through the gateway. Verify v2 session, current and pinned wheel GETs, tasting creation and replay, history and detail and anonymous shared results through strict `npm run api:verify` after generation and before sign-off. Extend private descriptors for reusable pairings and keep public wheel data limited to revision and root.

**Parallel implementation.** This fifth change follows `deduplicate-wheel-compositions`, `consolidate-wheel-frontend-architecture`, `unify-wheel-editions` and `organize-wheel-design-catalog` in order. Require their integrated shared revisions, registry, nine stock editions and preserved design inventory. Its modified requirements use that combined baseline. Review fixtures and header boundaries independently. Agree the compatibility contract before splitting backend and frontend work. One owner integrates wheel migrations, one frontend writer coordinates shared controls and stories, and one integration owner reserves generated files and gateway evidence.

Serialize the shared preview and registry edits with `add-sea-of-mist-profiles`, which owns Cloudy Mountains artwork. This change owns named wheel resolution. Coordinate shared design-system exports and Components.md with `select-all-aromas-by-infusion`, which owns the infusion selector. The two sets of controls and examples can proceed independently.

Coordinate the session contract, generated files and gateway evidence with `complete-production-authentication` and `verify-public-launch-readiness`. Coordinate bundle review with `protect-proprietary-source-code` and migration roles with `harden-production-deployment`, `deploy-lightsail-neon` and `bind-private-deployment-services`. No deployment is included.
