# Proposal

## Why

Opening a tea from history replaces the live tasting’s paper workspace with plain cards and a different phone layout. Keeping the familiar wheel and panels lets someone find their notes and compare infusions where they recorded them.

## What Changes

- Apply the same warm paper texture across all pages, including loading and error states, as requested during Apply.
- Adopt **B · Selectable rows, revision 1** (`pages-prototypes-saved-tasting--b`), selected in Explore. The [design](design.md) preserves the approved desktop and phone examples.
- Reuse the live paper surface, header proportions, framed scrolls, landscapes and compact Details switch. Replace entry controls with tea information, local start time, read-only stars and notes. Keep the complete saved wheel centered.
- Start tracked results on **All infusions**. Center each selectable infusion row around its title, read-only flavor chips and optional readings. Selecting a row changes its emphasis and the wheel highlights while every row and reading stays in place. Untracked tastings show a single unnumbered set.
- Keep owner actions separate from inspection. Put **Taste again** in the primary footer for active teas. Keep Edit metadata, Share and the accessible trash icon in Details. Present corrections in a dialog.
- Give public links the same review layout with a language control and no account navigation or owner actions.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `design-tokens` — Extend the shared paper background across pages.
- `tasting-wheel` — Define the responsive saved workspace and centered, selectable rows with localized chip ordering.
- `tasting-history` — Define owner action placement, correction dialog behavior and continuity when returning to the review.
- `tasting-sharing` — Match the public presentation to the selected workspace while preserving private data isolation.

## Impact

The frontend and Django admin share one background asset through the gateway. History cards, live entry, wheel geometry, stored observations, API contracts, sharing permissions and dependencies stay unchanged. Acceptance includes typed production Storybook coverage, comparison with revision 1 in English and Ukrainian, design verification and the owner and public browser journeys.

**Parallel implementation.** No prerequisite change or overlapping active change was found. This change owns the shared review styling in `frontend/design-system/`, `frontend/components/Result.tsx` and its layout, the two result routes, `frontend/pages/_app.tsx`, relevant stories, tests and reviewed reference updates. Build and verify the shared presentation first. Data projection tests can proceed independently. Once the review interface is stable, private and public integration can proceed separately. One integrator owns the common shell, production page stories and visual references. Coordinate any concurrent edits to those paths before integration.
