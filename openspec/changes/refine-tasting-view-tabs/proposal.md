# Proposal

## Why

The dark selected tab competes with the wheel, and “3D” alone gives little indication that the view traces flavour across infusions. The first contour floats above the wheel and timed playback can move away from the infusion a viewer is studying.

## What Changes

- Adopt [3B · Centered labels](http://127.0.0.1:6082/?path=/story/pages-prototypes-wheel-plane--centered), story `pages-prototypes-wheel-plane--centered`, revision `9d28dfcf5307`. See the [approved captures](design.md#approved-reference).
- Use a borderless header with three compact, icon-bearing tabs. Centre the text itself in each tab. Limit the fine line to the tab group and use a soft green wash and stronger underline for the selection.
- Keep Full wheel and Taste profile. Rename the third tab **Taste evolution 3D** in English and **Розвиток смаку 3D** in Ukrainian.
- Place infusion 1 on the plane of the wheel in 3D. Preserve relative spacing, missing infusion numbers, intensity radii and the overhead view.
- Remove Play, Pause and timed advancement from both projections. Keep All, direct selection, tracing, rotation, zoom and animated transitions.
- Apply the same behaviour to current tasting, saved owner review and public review wherever views are available. Preserve header height, drawing area, permissions and accessibility.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tasting-profiles` defines the view names, first plane and manual inspection.
- `atomic-components` defines centred, icon-bearing tabs and manual projection controls.
- `frontend-compatibility` limits the border exception to populated tasting view headers.
- `aroma-tasting-layout` preserves live workspace dimensions under the borderless header.
- `tasting-wheel` aligns historical review and its selection rules with the live views.
- `tasting-sharing` preserves anonymous inspection and revocation without playback.

## Impact

Frontend only. Reuse shared controls and the profile header slot. Extend permanent Storybook and browser coverage. Preserve wheel artwork, intensity values, draft and review storage, API contracts and permissions.

**Parallel implementation.** No hard prerequisite is known. This change owns the profile controls, translations, geometry, interaction model, header slot and their checks. Shared controls, state and geometry can start independently under the [task ownership plan](tasks.md). Coordinate edits to design-system exports, component documentation and live stories with `redesign-tasting-sign-in`, which owns sign-in. Serialize overlapping visual references and live or review stories with `extend-selected-wheel-segments`, which owns wheel geometry. Preserve its continuous selected sectors. Keep deployment work and unrelated changes separate.
