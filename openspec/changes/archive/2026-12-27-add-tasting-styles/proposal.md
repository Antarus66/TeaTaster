# Tasting styles

## Why

Tasters want to choose how their tea looks without relearning its aromas or changing what they recorded. A small gallery can show additional designs with a fixed example while the initial launch remains free.

## What Changes

- Adopt **A · Gallery**, revision 1, `pages-prototypes-tasting-styles--a`, with **2 · Petals** for Lotus. One Style button opens a gallery. One selection sets the wheel, 2D profile and 3D view together. See the [selected screens](design.md#selected-design).
- Start on Classic. Guests and members can switch freely to Lotus folio with its overhead petal profile and Open blooms in 3D. Keep existing Classic behavior.
- Offer exactly three further combinations through one manually granted account unlock. Ink currents offers Brush wakes or Ripple pools. Mountain fan offers Paper folds.
- Show locked designs as still images of the fixed Spring Mist example, including the 3D view. No personal data, motion, interaction with the illustrated tea or payment flow.
- Preserve the exact pinned Classic catalog in every style. Give each wheel the independent layout and selection marks of its chosen sketch while preserving the actual categories and subgroups. The prototype's regrouping is illustrative. Preserve every selection, language, intensity and measured profile coordinate in current and historical tastings.
- Scope the gallery to live tasting and private review. Keep public reviews and the home preview on Classic. Pricing, checkout, subscriptions, automatic grants, sharing a premium style and cross-device appearance preferences are out of scope.

## Capabilities

### New Capabilities

- `tasting-styles` — Gallery, linked style choices, static sample previews and fallback behavior.

### Modified Capabilities

- `tasting-wheel` — Require style-independent hierarchy, profile measurements, colors, editing and historical fidelity.
- `tasting-profiles` — Keep Classic folds and support alternative artwork at the same measured points.
- `account-access` — Add one operator-managed account grant, independent of role.
- `api-resources` — Expose the grant in authenticated v2 session reads.

## Impact

- `backend/tea/features/accounts/` owns identity, migration, access policy, manual administration and session serialization. Extend `GET /api/v2/session/` (`v2_session`) in both JSON formats, with a required boolean on authenticated users. Keep guests null, HEAD read-only and DELETE unchanged. Coordinate deployment of the schema, strict validators and client.
- `frontend/src/features/account/` consumes the session. Shell passes access into tasting and private review. Shared design-system gallery, wheel and profile rendering precede those consumers. Preserve the public shell, draft format, tasting APIs, wheel versions and all existing tea records.
- Add permanent Storybook and gateway coverage. Exercise real guest, member, granted, revoked, administrator and error responses through `npm run api:verify` after regeneration and before sign-off. Verify offline examples, backend, frontend and visual checks together.

**Parallel implementation.** No outstanding change is a hard prerequisite on this checkout. Keep access and the gallery together because the same choice has different behavior for the two access states. Account work and the pure visual work can proceed after agreeing the access types. Serialize session, migration and generated-pair edits with `complete-production-authentication`, `implement-legal-document-acceptance` and `implement-account-data-management`. They own authentication, terms and account data respectively. This change owns the style field and its tests. Serialize shared header, wording and translation edits with `publish-legal-information`, `centralize-application-identity` and the account change. Preserve `complete-sharing-privacy` public isolation and `verify-public-launch-readiness` zero-payment scope. Rebase against the integrated versions and run combined checks before merging.
