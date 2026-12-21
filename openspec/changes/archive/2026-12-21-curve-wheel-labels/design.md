# Design

## Context

AromaCircle uses a 2120-unit square SVG. Its layout supplies angular spans and nesting depth. Category text currently rotates as a single line, while taste text inherits its sector rotation. ReviewWheel reuses this renderer. The selection rationale is in [the proposal](proposal.md).

## Goals / Non-Goals

Keep positioning deterministic across viewport sizes and saved hierarchies. Keep hit testing and accessible names on the existing groups. Leave navigation, selection state, data and radial text rendering alone.

## Decisions

1. **Render one shared SVG label declaratively.** Add a typed arc label to the design system. Pass localized text, radius, direction, length and typography. Use a hidden guide in defs, a unique stable React useId reference and a centered textPath with 50% offset, middle anchor and central baseline. Native text preserves one string and font shaping. Per-letter positioning would duplicate shaping work. Discard the prototype’s DOM observer and transform parsing.
2. **Compute placement from the wheel layout.** Use the span midpoint for category rotation and the existing rotated group for taste. Apply rotation once. Use radius 490 for families, the actual band midpoint at each nested depth and 400 for taste. In local coordinates trace the upper semicircle through twelve o’clock. Reverse endpoints and sweep for normalized midpoints strictly between 90 and 270 degrees clockwise from twelve. This preserves letter order without mirroring glyphs. A fixed bend would miss the radius on other rings.
3. **Match the chosen hierarchy.** Set depth-zero type to 28 SVG units, up from 22. Target 1.35 times the previous fitted length, capped at 88% of the family arc length (radius times span in radians). Preserve the current size and length bounds for subgroups and taste. Use spacingAndGlyphs to fit complete words. Use regular weight 400 at depth zero and retain 650 for all subgroups. Preserve taste and radial weights, the wheel font, theme and versioned colors. Scale through the viewBox so the same geometry fits both phone and desktop.
4. **Preserve interaction.** Keep text a direct child of the existing group so hover, focus and selected styles continue to apply. Keep guides out of hit testing and text pointer-transparent. Let the existing group own its role, accessible label and handlers.

## Risks / Trade-offs

- Narrow sectors can compress long translations. Inspect the longest labels and selected weights in both locales at phone and desktop widths.
- Duplicate SVG references can attach labels to another wheel. Exercise two instances together and rerender after language changes.
- The concurrent review and navigation change touches the renderer and references. Reconcile against its current layout, preserve its behavior and inspect each visual difference before accepting any reference update.

## Migration Plan

Land the shared component and stories first, then integrate the renderer and permanent page stories. Compare against the selected rendering before removing the disposable story. Roll back by reverting the renderer and associated visual changes. Stored wheels need no migration.
