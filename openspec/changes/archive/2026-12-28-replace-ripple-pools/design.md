# Design

## Context

Selected G, Living pool revision 3, in the main checkout at `/Users/Andrii/Code/Pet/tea-taster` on df2c4a1. The Storybook IDs are `pages-prototypes-ripple-pools--g` and `pages-prototypes-ripple-pools--g-overlay`. Their temporary files live in `frontend/stories/RipplePoolsPrototype/`, including the story, Study, Scene, Wheel, catalog, water, styles and art helpers. The shared AromaAtlas fixtures belong to a separate review. Rejected branches were removed on selection.

| View | Desktop | Phone |
| --- | --- | --- |
| Full wheel | [English](screenshots/en-1440-atlas-g-wheel.png) | [Ukrainian](screenshots/ua-390-atlas-g-wheel.png) |
| One infusion | [English](screenshots/en-1440-atlas-g.png) | [Ukrainian](screenshots/ua-390-atlas-g.png) |
| All | [English](screenshots/en-1440-atlas-g-overlay.png) | [Ukrainian](screenshots/ua-390-atlas-g-overlay.png) |

## Goals / Non-Goals

Preserve the painted lake, radial labels, printed family tracks, pebbles, shared center and translucent washes. Use the actual pinned edition's order, language, colors and full hierarchy. Keep the existing responsive tasting controls, active infusion, keyboard focus, touch, reduced motion and error recovery. Only the study has an order switch and local editing panel. Keep the 3D geometry, camera, access rules, data and other wheels intact. The approved follow-up carries the smaller stones and blue water into the tower.

## Decisions

- **Readability.** Separate the SVG lake and printed rim from the canvas shore, contour and stone drawing. Reuse shared type, paper and illustration primitives.
- **Predictability.** Use the existing profile points, selection and projection. Smooth radial gaps, sample the same path at equal scale increments from the center and paint all washes before edges. Keep missing strengths on the existing fallback radius. Tilt the same Ripple pools rim throughout the transition into 3D and back. Keep the projected ripples and camera geometry. Use the same gradient stops and stone painter in both views. The hover stroke follows the silhouette in gold and ivory. Keep the existing hit radius.
- **Cohesion.** The design system owns the art and localized premium names. Each raised level paints its stones before the next level. Preserve the hatching for unscored notes in both projections. First verify the catalog mapping and geometry, then connect ProfileScene, gallery, hover and fixed prints. Reuse the production profile and tasting wheel stories for sustained coverage.
- **Coupling.** Keep typed style keys and readonly geometry in the existing client renderer. Canvas effects stay within the stage lifecycle. The gallery consumes local sample assets and keeps its existing failure state. No runtime Storybook dependency, feature model change or new API.

## Risks / Trade-offs

Coincident stones share space. Keep the table, trace and point hit tests authoritative. Compare G against the production order on phone and desktop and compare the old and new tower captures directly. Retire only the reviewed prototype files after permanent coverage is verified. Reverting the frontend art, mapping and new stills restores the previous appearance without a data migration.
