# Proposal

## Why

This retrospective records the approved Shino wheel and option 05, Painted Petals, implemented in `e9a0550` and merged into main in `d048570a`. Tasters wanted a distinct ceramic wheel whose profile and 3D views use the same glaze. Existing tastings must keep their published wheel.

## What Changes

- Offer Shino as a separate free wheel with an iron-painted bridge and crackled glaze. Preserve the installation default. See `organisms-aroma-circle-shino--live` and `organisms-aroma-circle-shino--phone`.
- Use the selected `pages-prototypes-shino--i` and `pages-prototypes-shino--j` designs for both measured views. Colored petals carry painted tips without a connecting outline. Each infusion occupies its own layer in 3D.
- Include Shino in wheel availability, the animated picker preview, live tasting and saved owner review.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `wheel-catalog` — Publish a fourth free edition with its own hierarchy and shared aroma identities.
- `tasting-styles` — Offer enabled Shino artwork in the existing picker.
- `tasting-wheel` — Support the detailed and compact Shino wheel and its aroma list.
- `tasting-profiles` — Render Painted Petals at the recorded angles and strengths.

## Impact

The Django wheels feature owns the seed, migration and availability rules. The existing v2 current and pinned wheel reads supply the picker, draft and review. The design system owns the wheel, list and shared profile drawing. No new endpoint, entitlement or change to the stored tasting format is required. Strict API coverage for the existing wheel reads belongs to `npm run api:verify` in the frontend.
