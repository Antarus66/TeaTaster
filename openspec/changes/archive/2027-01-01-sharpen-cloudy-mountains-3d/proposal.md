# Proposal

## Why

Cloudy Mountains drops to a 360-pixel draft during rotation, so the clouds turn blocky until release. Wrapped decoration also makes the sides hard to distinguish from the illustrated tops.

## What Changes

- Adopt **A · Ink rim, revision 1** (`tea-views-mist-rotation--a`). Keep a continuous dark outline, rounded blue-green shading and the same detail while moving and at rest.
- Let the picture follow upward-facing cloud tops, fading near the horizon. Keep sides and undersides free of pictures at every angle.
- Use this treatment in live, owner and authorized shared 3D views and their moving Cloudy Mountains gallery preview. Preserve the full wheel, 2D plan, existing camera limits, controls and measurements. The review presets are inspection aids only.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tasting-profiles` — require stable detail and top-only artwork during 3D movement.
- `tasting-styles` — keep the eligible animated gallery preview consistent with the production tower.

## Impact

The frontend design system owns the renderer under `frontend/src/design-system/wheels/designs/CloudyMountains/profile/`. Reuse ProfileScene, its camera and projection, the gallery journey, shared tokens and the installed Three.js dependency. Preserve drawing identity, saved and public data, accessibility and API contracts. No backend, schema or storage changes.

**Parallel implementation.** No outstanding functional prerequisite. The volumes and preview from `add-sea-of-mist-profiles` already exist. Its pending delta describes curls following the surface. This change limits those curls to the top. Coordinate that wording at archive. Geometry tests and reference comparisons can start independently. Verify shared rendering before wiring callers. This change owns Ink rim and its catalog replacement. Serialize shared projection edits with `trace-consecutive-aromas-in-3d` (owns traces), gallery edits with `standardize-dian-hong-showcase` (owns sample data) and catalog edits with `organize-wheel-design-catalog` (owns navigation). Preserve their contracts. Coordinate prototype retirement with [PR #26](https://github.com/Antarus66/TeaTaster/pull/26) so the study cannot return after cleanup.
