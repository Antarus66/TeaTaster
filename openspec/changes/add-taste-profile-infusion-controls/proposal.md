# Proposal

## Why

Taste profile makes viewers reach into the tracing panel to change infusions. A short column beside the wheel lets them isolate one infusion and return to the whole tasting in place.

## What Changes

- Adopt **A · Side column with All above**, revision 1, Storybook `tea-views-profile-geometry--a`. See the [approved views](design.md#selected-design).
- Always show names in Taste profile. Put the Infusions checkbox at the right end of the 2D camera bar for tracked tastings and start with it on. Open both projections from Full wheel with all infusions visible. Keep each projection’s choices only while that tasting is open. Keep both 3D defaults on.
- Show a right-hand column of recorded numbers with **All** above. Choosing a number isolates it. Choosing All clears the inspection and disables that button until there is another selection. Keep the table, Infusions tab and existing panel All synchronized.
- Cover live, owner and authorized public views across the supported wheels. Preserve unnumbered sessions, pinned artwork, measured points, Full wheel editing and 3D behavior.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tasting-profiles` gains independent 2D display settings and a second way to control the shared inspection.

## Impact

The shared frontend profile workspace owns this behavior. Extend the design system’s camera controls and scene, reuse its checkbox, number and button components, and keep selections in the existing profile controller. Add permanent Storybook and gateway coverage and compare with revision 1 before retiring the study. No API, storage, account, permission, translation-key or dependency changes are expected.

**Parallel implementation.** No hard prerequisite is known. This change owns the 2D controls, profile inspection state, scene integration and associated tests. The controller and control examples can proceed independently once their interface is agreed. Integrate the shared components before updating page stories. Coordinate edits in `ProfileScene`, wheel rendering and the tasting-profiles spec with `add-sea-of-mist-profiles`, which owns the mist artwork. Preserve the scroll layout from `refine-tasting-scroll-panels` and the catalog structure from `organize-wheel-design-catalog`. Serialize shared scene, story and catalog edits with any remaining work there. A separate local `trace-consecutive-aromas-in-3d` study owns 3D traces and needs no change for this design.
