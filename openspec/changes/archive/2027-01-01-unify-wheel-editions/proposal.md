# Publish the three remaining wheel designs as editions

## Why

Ink currents, Ripple pools and Mountain fan currently decorate a live draft but do not identify the wheel a taster saves. The backend treats their keys as samples while Glazed Cup and Lotus folio already have independent premium publications.

## What Changes

- Publish one premium edition each for Ink currents with Brush wakes, Ripple pools, and Mountain fan with Paper folds. Reference the existing `TeaWheel` revision once per publication. Keep the 136 aroma IDs, 16 families and 44 subgroups shared with every non-room wheel. Only the Tea Room wheel uses `TeaRoom`.
- **BREAKING for future explicit selections.** An eligible choice now pins the selected publication in the draft and save, using the existing edition switch, reconciliation and undo. Refreshing a menu or reopening an old draft never converts a temporary selection into a save.
- Reuse the current premium cards, existing locked Spring Mist samples and established drawing, profile and evolution treatments. Preserve the same gestures and access checks. Use the existing published-edition state for granted users. Introduce no new layout, picker control, checkout, price, grant or visual design.
- Replace legacy sample entries atomically, conserving hidden state and section order. Keep previous publications, older cached menus, pending submissions, exact retries, owner results and public shares readable. A historical renderer name alone cannot authorize a new save.
- Keep the selected Storybook B · Reading pane revision 1 (`pages-prototypes-wheel-catalog--b`) available as a reference for the three `TeaWheel` trials. Its permanent catalog and cleanup have their own change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `wheel-catalog` gains independently versioned premium editions and an upgrade from temporary picker keys.
- `tasting-styles` applies existing publication selection to the promoted editions, retaining locked previews and access restrictions.
- `tasting-storage` pins the three editions through submission, replay and private and public result loading.

## Impact

**Backend.** `backend/tea/features/wheels/` owns publication, compatibility checks, administration, order and seeding. The single `tea` migration chain handles upgrades. Tastings owns validation, ownership and replay. Sharing preserves the public allowlist. Retain the current account and release contracts.

**Frontend.** Use the typed design registry, pure publication model and existing design system first. Tasting owns selection and saves. Shell owns account decisions and administration. History, review and sharing use the pinned version. Keep the existing renderers, update the affected permanent stories and test all three views on both sides of access.

**API.** Preserve v2 paths and media. Verify GET `/api/v2/wheels/current/`, GET `/api/v2/wheels/{id}/`, GET and POST `/api/v2/tastings/`, GET `/api/v2/tastings/{id}/` and GET `/api/v2/public/tastings/{token}/`. Include session decisions and the protected admin form in gateway checks. Require feature-specific strict `npm run api:verify` evidence after generation and before completion.

**Parallel implementation.** Requires `deduplicate-wheel-compositions` for the shared revision, current Lotus identity and legacy reader, then `consolidate-wheel-frontend-architecture` for the verified registry and menu adapter. Agree the three identity tuples before separate backend and frontend work. This change owns new wheel migrations, the three registry entries, picker normalization and generated pair. Coordinate migration grants and seed rehearsal with `harden-production-deployment`, `deploy-lightsail-neon` and `bind-private-deployment-services`. Serialize pair generation and gateway evidence with `complete-production-authentication` and `verify-public-launch-readiness`. Hand the final inventory to `organize-wheel-design-catalog`.
