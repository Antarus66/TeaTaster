# Tasks

Start section 1 independently. Own tokens, theme and _app.tsx. Run frontend commands from `frontend/`. Use the [proposal](proposal.md) for scope and the [design](design.md) for integration decisions.

Complete local sections in order. A task ending in .3 publishes the output of that section only after its checks pass. Make the tested changes available to dependents. See the [parallel implementation map](proposal.md#parallel-implementation-map).

Use the [read-only scheduling check](../enforce-design-system-reuse/tasks.md#read-only-scheduling-check) from the repository root to see available work across all changes. Use separate working copies for concurrent builds and isolated test data for browser journeys. Integrate the named outputs before relying on their completion flags.

## 1. Theme and token exports

- [x] 1.1 Define typed semantic palette, opacity, focus and elevation values in design-system/tokens. Add a table test covering all 18 interface swatches, scrim, chip line and profile shadow.
- [x] 1.2 Define type roles, sizes, line heights, spacing, radii, hit areas and wheel-specific constants. Verify the reference role values and separate printed font in Vitest.
- [x] 1.3 Publish stable token, CSS and theme entry points with a documented generation command. Verify deterministic output twice, shared values in CSS and the theme, and standalone imports from an isolated component.

## 2. Theme provider in both route branches

- [ ] 2.1 Install root styles and a shared theme above the public route split in pages/_app.tsx. Add a render test proving the public branch loads the theme without session or draft providers.
- [ ] 2.2 Connect portal styles and default focus and disabled values. Test computed values on a page, dialog and menu with keyboard focus.
- [ ] 2.3 Verify a direct load and client navigation in the production build, checking first paint, hydration and public network isolation. Publish the verified provider entry for the shell migration.

## 3. Token and rendering checks

- [ ] 3.1 Compare board 9 values with computed styles on desktop and phone using the palette and type assertions. Confirm responsive title roles resolve independently.
- [ ] 3.2 Run wheel layout and historical color tests against inherited colors, changed families and white inner rings. Confirm no wheel snapshots or catalog data changed.
- [ ] 3.3 Run npm run typecheck, npm test and npm run build on the token integration and record passing checks and any rendering environment limits.
