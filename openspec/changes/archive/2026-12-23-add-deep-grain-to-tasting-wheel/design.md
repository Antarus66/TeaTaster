# Design

## Context

The approved [C · Deep grain](http://127.0.0.1:6036/?path=/story/pages-prototypes-wheel-paper--c) is revision 1 of `pages-prototypes-wheel-paper--c`. Captured from the working tree at `/Users/Andrii/Code/Pet/tea-taster` on main, base `acc7a8739599af1f1b466329276e1d86b295d82f`. The untracked prototype is `frontend/stories/WheelPaperPrototype.stories.tsx`. It uses the shared LiveFixture and liveDraft. There are no exclusive helpers or fixtures.

These wheel crops preserve the selected appearance before production integration.

| Viewport | English | Ukrainian |
| --- | --- | --- |
| Desktop 1440 × 900, wheel 840 px | [Desktop EN](evidence/tea-chosen-1440enc.png) | [Desktop UA](evidence/tea-chosen-1440uac.png) |
| Phone 390 × 844, wheel 358 px | [Phone EN](evidence/tea-chosen-390enc.png) | [Phone UA](evidence/tea-chosen-390uac.png) |

## Goals / Non-Goals

Match the approved fibre density while leaving the responsive square, scrolls, wheel geometry, typography and input behavior intact. No palette edits, new asset, user option or change to the page grain. Page-strength grain remains a future design note in the paper README.

## Decisions

1. **Shared surface.** Define a reusable decorative CSS treatment in `frontend/design-system/paper/` using two aligned repeats of `--tt-paper-texture` at natural size and full opacity, fixed to the page origin, with luminosity blending and no base paint. Document and demonstrate the effect on a colored surface in the typed Paper stories before integration. This reuses the actual fibres and avoids baking a palette into artwork.
2. **Wheel geometry.** Apply the treatment once to the existing positioned chart anchor through a pointer-transparent pseudo-element. Let the wheel own its circular mask, from 450/1060 to 980/1060 of the square’s half-width. Leave the center and outer tips untouched. Scope styling to the chart, avoiding the prototype’s global selector. The common AromaCircle covers live and ReviewWheel consumers. Preserve SVG fill attributes and opacity exactly. Individual pixels vary in brightness by design.
3. **States.** Keep the same mask through empty, hover, keyboard focus, selected and infusion-filtered states. Leave hints and dialogs unobscured. Maintain existing touch targets and gestures. No layer should appear in the missing-wheel state. Keep the treatment decorative and outside the accessibility tree.
4. **Comparison.** Use the frozen crops above as the visual reference. The temporary story renders the live component, so guard its extra overlay once the production layer exists. Compare permanent LiveTasting and Review stories with matching fixtures, viewport, locale and loaded fonts. Confirm the original historical colors separately against the saved data.

## Risks / Trade-offs

- Blending can reduce label contrast or change apparent brightness → compare fine text, highlights, dividers and source fill values across both sizes and languages.
- Fixed backgrounds can behave differently on mobile → check alignment on resize and touch devices. If masking or blending is unsupported, omit the enhancement. Asset failure leaves the existing SVG visible.
- Concurrent intensity and profile work touches the same screens → coordinate shared edits as described in the [proposal](proposal.md). Keep the style independent of their state.

## Migration Plan

No migration. Removing the decorative layer restores the earlier appearance. Retire only the temporary wheel paper story after the permanent examples pass verification. Retain the evidence here.
