# Browse all wheel designs in one Storybook catalog

## Why

Published wheels, experiments and older artwork are spread across component, page and prototype stories. A contributor needs one entry for each design and a reliable way to find all its views and earlier versions.

## What Changes

- Adopt **B · Reading pane**, revision 1, story ID `pages-prototypes-wheel-catalog--b`. The user selected the [desktop](evidence/desktop.png) and [phone](evidence/phone.png) arrangement with an alphabetical list and a single large preview. Keep search, count, status filter, selected row, available Wheel / 2D / 3D tabs and links to original examples and variants.
- Provide one permanent Storybook destination. Group by canonical design name first and by available view second. Start from the frontend registry and extend it only with Storybook-specific examples, studies, historical artwork and archive links.
- Preserve the [selection inventory](evidence/selection.json). It records 21 named designs, 47 view entries, 93 story destinations across 81 distinct stories and six earlier prints. Changes in publication status update existing rows. Keep historical versions individually reachable.
- Use current `TeaWheel` data for every published design except Tea Room, which uses `TeaRoom`. Preserve the original data for explicitly historical examples. Move the three trials to published status when their editions land. Keep availability, payment and administrator order independent of alphabetical browsing.
- Verify the production replacement against B before removing only its disposable catalog files. Preserve every wheel design, its artwork and its independent source stories.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `component-catalog` gains a searchable, accessible, offline wheel design catalog with preserved views, variants and archive destinations.

## Impact

**Owner.** Frontend Storybook owns the page, its typed example metadata, archive assets and verification. Reuse shared design-system controls, tokens, theme and the registered wheel renderers. Extend shared controls first only for a demonstrated gap. Keep catalog data out of application bundles. No route, Django, API, payment, picker or runtime storage change.

**Parallel implementation.** Inventory and archive verification can start independently. Integration requires `consolidate-wheel-frontend-architecture` to export the verified registry and `unify-wheel-editions` to publish the three designs using the `deduplicate-wheel-compositions` contract. The edition owner finishes active design stories and fixtures first. This change owns `frontend/stories/` catalog files, the catalog guide, its coverage in `frontend/.storybook/`, and the final continuity entry. Coordinate any shared controls, `Components.md` and continuity edits with the frontend writer. Coordinate release inventory with `protect-proprietary-source-code` and `verify-public-launch-readiness`. Keep unrelated prototype files and live application behavior intact.
