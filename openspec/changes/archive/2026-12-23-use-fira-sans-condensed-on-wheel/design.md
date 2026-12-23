# Wheel typography

## Context

Option B revision 1 is the live tasting fixture on `codex/parallel-integration-type-r2` at `5998e83` in `/Users/Andrii/Code/Pet/tt-type-r2/integration`. Story ID `pages-prototypes-wheel-type--b`. The prototype changes only the inherited wheel family. The reference captures show the existing tracked selections.

| Language | Desktop | Phone |
| --- | --- | --- |
| English | [1440 × 900](evidence/1440-en.png) | [390 × 844](evidence/390-en.png) |
| Ukrainian | [1440 × 900](evidence/1440-ua.png) | [390 × 844](evidence/390-ua.png) |

## Goals / Non-Goals

Use one locally supplied family for every label on the wheel. Keep the existing fitted circle between desktop side panels and above mobile selections. Preserve ring order, paths, target areas, colors, emblem and highlight treatment. Leave non-wheel typography and historical records alone.

## Decisions

1. Set the shared wheel family token to Fira Sans Condensed with a local sans-serif fallback. Reuse the design-system font entry points in both builds. Bundle licensed Latin and Cyrillic WOFF2 subsets with provenance from Fontsource 5.3.1. Local assets support offline Storybook and make the result independent of installed fonts.
2. Keep the shared SVG renderer and ArcLabel geometry. Apply no per-page overrides. Families, subgroups and taste arcs retain their orientation. Outer and character labels stay radial. Verify hover, keyboard focus, active emphasis, removal and switching infusions. Saved and public views retain their read-only behavior.
3. Preserve the target checkout’s existing weight rules. The reference branch requests 400 for families and 650 for subgroups, which resolves to the 700 file. Main already uses 400 for both. Preserve that update when integrating there. Ordinary selectable labels use 500, hover 800 and selected 900 with the existing stroke. Ship the weights actually needed by the target renderer. Audit integration differences separately from the family change.

## Risks / Trade-offs

- The 840 px desktop wheel becomes 358 px on the sample phone. A 22-unit label scales to about 3.7 CSS px on that phone. Fixed SVG lengths constrain legibility. Check long Ukrainian labels and bold selections for collisions and missing glyphs. This change cannot guarantee comfortable reading at every size.
- A fallback may hide missing weights. Check actual rendered faces after loading, then separately block fonts and test interaction. Inspect wheel geometry and stored choice IDs before approving visual updates.

## Migration Plan

Ship the licensed assets, shared token and generated CSS together. Revert that set and matched references to roll back. No data migration. Compare against B before removing the temporary export in `frontend/stories/WheelTypePrototype.stories.tsx` and its exclusive `frontend/stories/WheelTypePrototype/` fixtures (wheel.css, fira-sans-condensed.css, license and ten WOFF2 subsets). Permanent coverage belongs in Foundations, Live tasting, guest History and Review stories. Preserve these screenshots.
