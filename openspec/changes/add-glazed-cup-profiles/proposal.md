# Proposal

## Why

Glazed Cup opens with a swirl of pigment, but its two inspection views still draw the same sharp folds as the older wheel. The selected C designs carry the glaze through a tasting while keeping every aroma and intensity readable.

## What Changes

- Adopt **C · Pearl trails**, revision 1, [`pages-prototypes-glazed-cup--c`](http://127.0.0.1:6024/?path=/story/pages-prototypes-glazed-cup--c). Soft, tapering trails curl into an ivory well. Each measured occurrence appears as a pearl at its true angle and strength radius.
- Adopt **C · Glaze ribbons · 3D**, revision 1, [`pages-prototypes-glazed-cup--c-tower`](http://127.0.0.1:6024/?path=/story/pages-prototypes-glazed-cup--c-tower). Light catches the edges of curved ribbons between consecutive appearances of the same aroma. Separate appearances remain separate across gaps.
- Use this pair wherever the pinned Flowing hues publication is shown, including live tasting, owner review and public review. Retain the Full wheel, existing view transitions, table, tracing, camera and access rules. Keep the existing gallery hover journey consistent using its fixed sample.
- Keep the 2D view usable without WebGL. Load the local Three.js renderer on demand and preserve inspection and recovery if 3D fails. Keep all other artwork, including the 144-aroma predecessor, unchanged.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tasting-profiles` gains Glazed Cup artwork, continuity, selection and rendering recovery requirements. Existing measurement and interaction requirements still apply.

## Impact

The frontend design system owns both renderers, their shared scene and the gallery preview. Live tasting and review consume the same scene. Reuse the pinned geometry, translated labels, color tokens and controls. Provide permanent Storybook and gateway coverage, using the [four approved reference captures](design.md#selected-design) for comparison.

Three.js and its TypeScript declarations are currently local study dependencies. Apply will declare and lock them for reproducible builds, check the shipped notices and verify that the initial wheel stays lightweight. No API, schema, stored tasting, wheel publication, entitlement, feature flag or production deployment changes are needed.

**Parallel implementation.** No known prerequisite change. This change owns `frontend/src/design-system/organisms/ProfileScene/`, `frontend/src/design-system/profile/`, the Glazed Cup branch of `StyleGallery/WheelPreview/journey.ts`, the frontend dependency files and associated tests. Establish one shared projection contract first. The two drawing modules can then proceed independently. One integrator owns shared scene wiring and gallery composition.

Coordinate any shared edits to `THIRD_PARTY_NOTICES.md` with `protect-proprietary-source-code`, whose owner maintains the root inventory. This change supplies dependency details and owns any frontend distribution notice changes. Leave header navigation to `reorganize-member-navigation-and-terms` and launch performance checks to `deploy-lightsail-neon`. Their existing interfaces suffice. Serialize concurrent edits to the same files or lockfile.
