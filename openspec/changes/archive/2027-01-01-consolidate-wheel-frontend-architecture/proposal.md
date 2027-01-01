# Give wheel designs one frontend home

## Why

A Citrus change currently touches decisions scattered across the wheel, profile panel, painting, previews and publication validation. Separate camera, pigment and design selection rules make it easy for a preview to disagree with a saved tasting.

## What Changes

- Establish executable ownership, dependency, accessibility and continuity checks before moving production files.
- Group each supported design under `frontend/src/design-system/wheels/designs/` with one typed registry, design-specific views, assets, stories and tests. Share geometry, input handling, camera and painting primitives where their consumers share the same behavior.
- Resolve versioned data once through the pure wheel model. Separate a renderer's identity from a composition, publication, access decision or display name. Supply preview and live rendering with the same design definition and different input data.
- Keep existing entry points for the wheel, profiles and picker. Separate card rendering from menu policy and draft switching. Preserve existing behavior including fixed samples, temporary styles, painter order, keyboard focus, touch, lazy loading, rendering recovery and pinned public reads.
- Preserve all illustrations and fixtures. Leave the selected Storybook reading pane in place. This change introduces no new drawing, layout, offer, API field or database change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `frontend-architecture` gains enforceable ownership, registration and compatibility checks for wheel designs and their shared rendering dependencies.

## Impact

**Owner and boundaries.** The frontend design system owns the registry and shared visual work. The pure `shared/models/wheel` and `shared/models/profile` APIs own version interpretation and calculations. Shell supplies access and header placement. Tasting owns requests, draft edits and undo. Home, review, sharing, wheel administration and Storybook consume the same visual contract. Preserve existing public component signatures, generated contracts, route behavior, theme, versioned colors and localized labels.

**Parallel implementation.** First integrate `deduplicate-wheel-compositions` with verified current and historical Lotus reads and the exclusive `TeaRoom` assignment. Read-only mapping and baseline preparation can start earlier. Take the final baseline after integration. One frontend writer owns `frontend/verification/architecture/`, wheel-related component paths, stories, tests, imports and public entries. Serialize shared model, registry and gallery edits before `unify-wheel-editions`. Reserve the permanent reading pane and prototype cleanup for `organize-wheel-design-catalog`. Coordinate bundle and asset inventory with `protect-proprietary-source-code` and shared verification evidence with `verify-public-launch-readiness`. No release work is included.
