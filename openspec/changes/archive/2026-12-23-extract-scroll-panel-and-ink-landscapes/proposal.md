# Proposal

## Why

Rendering a hanging scroll currently requires a page to import private CSS, position separate rollers and pick a particular form or tray structure to get artwork. The design system should deliver a complete panel with any content and let other components reuse the artwork independently.

## What Changes

- Adopt **A · Closing wash, revision 1** (`pages-prototypes-landscape--a`). The landscape uses free space after the content and before any footer. It recedes completely when space runs out. See the [approved views](design.md#approved-reference).
- Expose an opt-in `ScrollPanel` with its own frame, heading, content area and optional controls, artwork and footer. Keep plain `Panel` available.
- Expose a standalone decorative `Landscape` with ten named ink scenes, including the two original designs. Provide a bilingual Storybook gallery to compare them and exercise sparse and crowded panels.
- Migrate the live tasting panels to the shared composition. Preserve the mountains above Save, the valley below selections, the compact phone layout and the wheel geometry. Scene selection stays in Storybook. The app gains no picker, random rotation or preference.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `atomic-components` — Independently usable ink landscapes and a complete hanging scroll with an optional closing wash.
- `component-catalog` — A permanent, interactive ten-scene comparison and reproducible panel density examples.

## Impact

Frontend only. Reuse existing typography, tokens, paper assets and controls. The existing `aroma-tasting-layout` requirements remain acceptance criteria. No change to wheel data, tea records, drafts, saved reviews, backend, dependencies or persistence.

**Parallel implementation.** No external prerequisite is known. This change owns the shared panel and landscape under `frontend/design-system/`, their public exports, docs, artwork and permanent stories. The scene assets and frame can proceed independently against the [component contract](design.md#decisions). Combine and verify them before migrating consumers.

`compact-tasting-details` owns field density, tracking placement and assignment entry. Serialize changes to `frontend/pages/new-degustation.tsx`, `frontend/components/{Save,Tracking}.tsx`, `Phone.module.css`, `Scroll.module.css`, the live stories, browser assertions and visual references. Integrate on the latest verified layout and preserve its controls. This change owns only the panel composition and decoration at those seams. Coordinate shared exports, Components.md and any generated tokens through one integration owner.
