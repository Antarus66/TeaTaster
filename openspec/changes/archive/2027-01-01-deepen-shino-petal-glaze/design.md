# Shino Mineral wash

## Context

The [proposal](proposal.md) changes the painted surface in the Shino plan. The scene projects each observation, passes the active plane, labels, opacity and optional trace to the surface, then paints the measured dots with the returned brush. The same painter supplies saved stills and the gallery. This boundary lets the finish change without moving a single measurement.

## Selected design

The user chose **A · Mineral wash**, revision 1, in **Tea views → Shino petal glaze**. Export `A` has the stable ID [tea-views-shino-petal-glaze--a](http://127.0.0.1:6084/?path=/story/tea-views-shino-petal-glaze--a). Open [Shino → 2D](http://127.0.0.1:6084/?path=/story/pages-wheel-catalog--reading-pane) and select Mineral wash.

| Storybook capture | English | Ukrainian |
| --- | --- | --- |
| Desktop, infusion 2 | [Eight marks](references/desktop-en.png) | [Eight marks](references/desktop-ua.png) |
| Phone, infusion 2 | [Eight marks](references/phone-en.png) | [Eight marks](references/phone-ua.png) |
| All six infusions | [43 observations](references/all-en.png) | |

The captures show the story canvas. The browser windows were 1440 × 920 and 390 × 844, with an additional 980 × 850 all-infusion view. The approved single-infusion renders matched byte for byte after pruning. The study starts on infusion 2 for comparison. Production keeps its existing opening selection. The review-only **Show original** checkbox swaps the finish in place. Exclude that control from the product.

The wheel fits the available stage, keeping the numbered controls beside the full rim and zoom controls below it. The wash follows the existing petal orientation and scale at both widths. Thin color at the center lets the clay show through. The body deepens as it extends toward each aroma and softens at its edges. The cracks continue across the colored area. See the [behavioral contract](specs/tasting-profiles/spec.md) for overlapping observations and texture failure.

Source checkout during selection was `/private/tmp/tea-shino-petal-glaze` on `explore/shino-petal-glaze`, based on `530c61da00fe14974e2277be2f8a2849d3c74393`. The chosen study is preserved alongside this plan under `frontend/stories/ShinoPetalGlazePrototype/`. It owns only `ShinoPetalGlazePrototype.stories.tsx`, `glaze.ts` and `Study.module.css`. Keep the shared `frontend/stories/profile/shino.ts` fixture and all earlier Shino studies.

## Goals / Non-Goals

Match the approved translucency, texture and soft perimeter at the existing scale, including small previews. Preserve the brush, selection, zoom, labels, focus, touch targets, trace and transition behavior. Leave the edition, vocabulary, wheel artwork, 3D cup, layout and controls intact.

## Decisions

1. **Cohesion and coupling.** Use the existing Shino design-system surface in `frontend/src/design-system/wheels/designs/Shino/profile/painted.ts` and `petals.ts`. Restrict the wash to Painted Petals. Altering the common scene compositor would affect other designs. Reuse the sampled ground, projected pool shapes and deterministic flecks. Preserve the existing `brush(ctx)` callback and its drawing order.
2. **Readability.** Name the pigment conversion and wash passes locally. Use each pinned hue with saturation `min(0.85, 1.32s + 0.1)`. The five evenly spaced stops from center to observation use lightness factors `1, 0.92, 0.78, 0.78, 1.06` with alpha `0, 0.52, 1, 1, 1`. Multiply five nested washes at spreads `1.035, 1, 0.96, 0.9, 0.8` and strength `0.225` each. A flat opaque fill would hide the microcracks.
3. **Predictability.** Use the approved surface opacity exponent `1.65` to limit pigment accumulation when layers overlap. Scope multiply to the wash. Restore normal compositing before flecks and marks. Do not apply a global filter to the canvas. Leave the existing trace predicate and hidden-plane behavior intact. Use the same point seed when an untracked tasting is saved.
4. **TypeScript and effects.** Keep `ProfileSurface`, `ProfilePoint` and `usePaintedPetals` signatures stable. Read labels through a guarded lookup. Derive local pigment values without mutating labels. Use existing texture readiness and fallback handling. No new state, timers, effects or material selectors are needed.

## Risks / Trade-offs

- Multiple washes may obscure pale colors or early dots. Compare infusion 2, All and a repeated aroma at matched scale. Check position, brush inputs and target identity independently of the background.
- A missing tile can change the blend. Exercise initial paint and failed decode, including zoom and recovery, with visible petals and marks.
- Catalog drift can hide the chosen version. Keep the study through visual review. Link the verified permanent Shino Profile story from the same 2D row before removing the temporary destination.

## Migration Plan

First verify the design-system painter and stable brush contract. Then check ProfileScene, ProfilePreview and WheelPreview with their existing data. Compare permanent typed examples against the references, including the original display at a matched scale. Coordinate the shared catalog edits listed in the proposal. Remove the study only after the combined checks pass. Roll back by restoring the prior Shino paint path and its matching story coverage. No data migration is needed.
