# Veined paper for Lotus folio

## Why

The bright wash across Lotus petals makes the flowers look glossy beside the paper wheel. A shared matte finish and one delicate stem will keep the diagram visually connected as the taster switches views.

## What Changes

- Adopt **C · Veined paper, revision 1** (`tea-views-paper-lotus--c`) for Taste profile and Taste evolution 3D. Use the existing wheel fibres, fine curved veins and matte versioned pigments.
- Anchor the fibres to the curved 3D petals as the camera moves. Keep one softly bending stem visible over the lower petals. Keep infusion gaps and measured tips intact. The overhead view stays stem-free.
- Preserve Full wheel artwork, selection, aroma traces, saved observations, camera behavior and other editions. Compare permanent Storybook views with the [approved captures](design.md#approved-reference) before retiring the prototype.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tasting-profiles` adds Lotus material and shared stem requirements alongside the existing Petals and Open blooms correspondence rules.

## Impact

The frontend design system owns Lotus painting. Tasting, review, shared results and existing previews consume it through the current projection. Reuse the paper asset, theme, geometry, controls and versioned colors. No new dependency, API, publication, permission, schema or data migration is required.

**Parallel implementation.** No known prerequisite change. Keep both modes together because they share one painter. This change owns `frontend/src/design-system/wheels/designs/LotusFolio/profile/`, Lotus dispatch in `profile/styles/surfaces.ts` and `profile/projection/paint.ts`, and Lotus tests, stories and links. The isolated painter can proceed alongside Shino and Cloudy Mountains work. Serialize shared scene, preview and catalog edits with `add-shino-kiln-freckles` and `add-sea-of-mist-profiles`, which own their respective artwork. Coordinate catalog data and checks with `redesign-guest-landing`, which owns guest links. Preserve the existing consecutive-pair behavior owned by `trace-consecutive-aromas-in-3d` and reconcile shared projection and spec edits before integration. The stem encodes no aroma relationship.
