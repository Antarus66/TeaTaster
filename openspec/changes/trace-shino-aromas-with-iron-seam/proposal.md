# Fire the selected Shino aroma trace into the glaze

## Why

Shino’s 3D cup represents each measured aroma with an iron freckle. Its current connector is drawn in screen space, so it can cross a fold or show through a wall that hides its endpoints. A trace fired into the same glaze makes the cup’s shape and the progression of the aroma readable together.

## What Changes

- Use the approved **A · Iron seam**, story `tea-views-shino-glaze-traces--a`, as rendered from revision `ccdf9020`. One fine, continuous, iron-brown stroke follows the outside wall between the selected aroma’s freckles on consecutive numbered infusions.
- Follow the wall through changes in strength. Let opaque clay hide the seam during rotation. Keep the larger original freckles legible at their measured positions.
- Use the existing aroma selection in live, saved and shared Shino tastings. Clearing the selection clears the seam. A missing infusion breaks the run.
- Keep the selected 3D reference in the Shino catalog until permanent production stories reproduce it. The [design](design.md) includes the approved desktop and phone captures.

## Capabilities

### New Capabilities

### Modified Capabilities

- `tasting-profiles` gains the surface and visibility rules for a selected aroma on the Shino 3D cup.

## Impact

The design-system Shino kiln owns the finish. The profile scene supplies the selected consecutive pairs and coordinates the existing projection painter. This is a presentation change using the existing wheel version, observations, selection and inspection controls.

**Parallel implementation.** The shared pair and selection contracts from `trace-consecutive-aromas-in-3d` are already in main. There is no outstanding prerequisite. Kiln work and its tests can proceed independently of other wheel finishes. Coordinate shared scene and catalog edits with `add-taste-profile-infusion-controls` and `standardize-dian-hong-showcase` if their work touches the same files. This change owns only Shino’s 3D trace and catalog destinations.
