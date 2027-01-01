# Proposal

## Why

The dark bars, woven bands and shaded edges on both live tasting panels compete with the aroma wheel. The selected **C · Celadon silk** keeps the paper flat and gives just the rolls a tangible finish.

## What Changes

- Extend the shared design-system `ScrollPanel` with one optional `appearance` prop for Woven, A · Rolled paper, B · Pale bamboo and C · Celadon silk. Keep Woven as the default for existing callers.
- Use the selected [revision 1 of the flat paper study](design.md#selected-design) (`organisms-scroll-panel--celadon-silk`) on **both** Tasting details and Selections in live Full wheel. Frame a subtly textured sheet with fine side rules and stationary muted green silk rolls with slim brass rings. Remove the woven bands, shaded edges and cast shadow from this finish.
- Preserve the circle, landscapes, text, controls, independent scrolling, keyboard access and state. Show the same finish on the active tablet panel. Keep phones flat with the existing green rules and no rolls.
- Document and test the shared component in isolation and in the permanent live Storybook examples. Compare them with the chosen renders before retiring the temporary study.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `atomic-components` — Support four self-contained scroll appearances, including compact behavior and a readable fallback when artwork fails.
- `aroma-tasting-layout` — Use Celadon silk for both live Full wheel panels while retaining the existing layout and interactions.
- `component-catalog` — Make all four appearances and their behavior in a real tasting independently reviewable in the permanent catalog.

## Impact

The design system owns `frontend/src/design-system/contracts.ts`, `molecules/scroll/ScrollPanel/`, scroll styling, local artwork, component tests and examples. The only public change is an optional `ScrollPanelProps.appearance` with values `'woven' | 'rolled-paper' | 'pale-bamboo' | 'celadon-silk'`. The tasting feature selects it twice in `frontend/src/features/tasting/components/LiveWorkspace/LiveWorkspace.tsx`. Reuse the theme, existing paper texture, panel layout, decorative landscapes and local fixtures.

Saved and public review retain their specified woven scrolls. Taste profile and 3D tracing panels retain their current finish. No changes to wheel artwork, tokens, data, API, backend, dependencies or rendering engine are expected.

**Parallel implementation.** No known prerequisite change. Capture the reference renders before integration. Verify the shared component before editing the live screen. History and profile work can proceed independently against the default finish. Serialize edits to `frontend/src/design-system/Components.md`, `frontend/stories/README.md`, `frontend/.storybook/catalog.spec.mjs` and visual reference manifests with `add-tasting-history-calendar` and `add-tasting-history-profiles`. Coordinate shared live story and catalog edits with `trace-consecutive-aromas-in-3d` and `add-sea-of-mist-profiles`. This change owns only scroll examples, assertions and reviewed live panel differences. The other changes own history and projection behavior and their evidence.
