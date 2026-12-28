# Design

## Context

The [proposal](proposal.md) covers the `brush` choice. The current ribbon painter in `frontend/src/design-system/profile/styles/surfaces.ts` mixes green and ink into every brush gradient and adds green filaments. Changing the opacity of the whole canvas would also fade markers and labels. The [requirements](specs/tasting-profiles/spec.md) apply to the ribbons alone.

### Selected design

**A · Watercolor** is export `A` in `pages-prototypes-ink-currents--a`. Both states use the Spring Mist fixture, All, six infusions, 42 outer observations and the reset camera. The four captures below matched fresh Chromium renders of the selected story pixel for pixel during proposal preparation.

| Approved view | Story arguments | Desktop · English · 1440 × 900 | Phone · Ukrainian · 390 × 844 |
| --- | --- | --- | --- |
| Taste profile · revision 1 | `initial:profile` | [2D desktop](screenshots/taste-profile-en-1440.png) | [2D phone](screenshots/taste-profile-ua-390.png) |
| Brush wakes · revision 2 | `initial:tower` | [3D desktop](screenshots/brush-wakes-en-1440.png) | [3D phone](screenshots/brush-wakes-ua-390.png) |

Source checkout at verification was `/Users/Andrii/Code/Pet/tea-taster`, local `main` at `09e9f30e7644b41e5d45c93e764d182f99897ebc` with uncommitted changes. The temporary story is untracked. Its exclusive files under `frontend/stories/InkCurrentsPrototype/` are `InkCurrentsPrototype.stories.tsx`, `Study.tsx`, `Study.module.css`, `InkScene.tsx` and `brush.ts`. Preserve them through comparison. Keep the shared `frontend/stories/profile/profileFixtures.ts` and other studies. The simplified wheel and “Show original profile” switch belong only to the study.

## Goals / Non-Goals

Keep the existing spiral silhouette, measured tips and paper visible between strokes. At desktop width the stage stays beside the inspection panel. On phones the stage stays above it with the existing header tabs and camera controls. Preserve text, keyboard focus, touch targets, independent Names and Infusions toggles, reduced motion, empty feedback and recovery to Full wheel.

This is a paint change within the existing brush style. Leave the wheel illustration, other renderers, data model, feature and grant decisions, saved edition and gallery interactions intact. No new palette, setting, artwork version or dependency is needed.

## Decisions

### Select the style before drawing

The published `tasting-profiles` and `tasting-styles` specs still describe a shared flat profile. The active `replace-ripple-pools` change owns that split. Its implementation is present in the working tree. Verify the separate flat painter and sample mapping before integration and sync those deltas before this one. This proposal adds a self-contained requirement without replacing the other change’s text.

Dispatch on resolved style `brush` in `profile/projection/paint.ts`. An SVG name such as `ink` is insufficient because another style can reuse the same disk. Keep the existing renderer for every other key. Compare Full wheel and both Ripple pools projections with the integrated baseline before accepting the change.

### Draw one wash per visible position

- **Readability.** Give the brush treatment a small named helper in `src/design-system/profile/styles/`. Reuse `edge('brush', …)`, the projected center of each infusion and the tip’s pinned leaf color. The approved brush has two translucent washes, fine tinted edges and pale highlights. Use the existing panel and muted tokens. Fade the same pigment to transparent to avoid a gray or green band. Keep genuine greens and dark pigments.
- **Predictability.** Compute the gradient length from the projected center to the tip, retaining the study’s minimum of 36% of the scaled radius on lift so a foreshortened stroke keeps its pigment. Reuse the current reveal and lift. For All, count the first visible occurrence of each aroma ID and effective level once per frame. Fade repeated washes in as layers separate, reaching full separation at 20% lift. Never deduplicate measurements or table rows.
- **Cohesion.** Keep placement, selection, gestures and motion in the shared scene. Draw the brush wash beneath the marks and annotations within the existing canvas pass. The study repaints at the marker landing threshold to replace production art. Production can skip the old brush surface directly, avoiding a second scene render. Save and restore canvas state around brush compositing.
- **Coupling.** Reuse typed `Projection`, `ProfilePoint`, selection and mark data. Keep inputs read-only, narrow selection variants and type the painter’s canvas effect explicitly. Use project aliases and type-only imports. The frame owns the short-lived set of visible positions. No component state, extra animation clock, public prop change or runtime story import is needed.

Keep single-infusion isolation in 2D and subdued surrounding layers in 3D. A row or selector traces all matching observations. A populated cell focuses its occurrence. Preserve the existing default radius for unset strength, hints, outlines and access to coincident observations through the table. Empty or inner-only selections draw no invented stroke.

### Reuse the production scene and previews

Use typed `ProfileScene` stories for a dedicated 2D brush profile, the existing `BrushWakes` tower and sparse or focused states. `InkCurrents` currently opens Full wheel. Keep that default. Exercise both projections from `Pages/Tasting wheels/Brush Wakes` and check the locked viewer through `PreviewOnly`. The gallery hover in `StyleGallery/WheelPreview/journey.ts` already calls the shared painter with a fixed example.

Regenerate only `profile/ink.webp` and `tower/brush.webp` under `frontend/public/styles/spring-mist-v1/{en,ua,cs}/` from the permanent stories. The existing `verification/stylePrints.mjs` writes multiple styles. Restrict its output to these six files or capture in isolation and copy only those files. Check the viewer’s 3D-first order, fixed content, hover return and failure state. Leave every wheel and unrelated print untouched.

## Risks / Trade-offs

- **Dense or pale observations** → Compare the selected captures and a 20-infusion example at both sizes. Keep high-contrast point and focus outlines independent of wash opacity. Check the trace and table without relying on color.
- **Layering during motion** → Verify direct entry, a mid-lift reversal, rotation, zoom and reset. Check for dark flashes and confirm that hit targets follow the original points.
- **Concurrent work** → Coordinate the paths in [Impact](proposal.md#impact) before touching shared files. The print generator and catalog builds need separate output directories if work overlaps.

## Migration Plan

Ship the shared brush renderer with the six reviewed stills in one frontend release. Reverting those changes restores the previous appearance without a data migration. After permanent coverage and checks pass, remove only the five temporary files listed above. Keep these reference captures with the change.
