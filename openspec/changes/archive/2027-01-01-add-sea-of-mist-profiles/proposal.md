# Proposal

## Why

Cloudy Mountains opens on a misty ink landscape, but its taste profile and evolution still use the generic folded contours. The selected clouds let a taster see which aromas give a tea its shape and how that shape changes with each infusion.

## What Changes

- Adopt **B · Sea of mist, revision 1** for both views, as selected in [`pages-prototypes-cloud-studies--b`](http://127.0.0.1:6024/?path=/story/pages-prototypes-cloud-studies--b). Preserve the [desktop](references/desktop-en.png), [phone](references/phone-ua.png) and [rotated](references/rotated-en.png) references.
- In **Taste profile**, join the visible aromas into a blue-green bank of mist with scalloped ink contours, curled crests and a translucent center over the mountain. The strongest reading sets each crest’s reach. Repeated readings shape its fullness. Keep every observation at its own bearing and radius.
- In **Taste evolution 3D**, build one continuous, rounded volume from each populated infusion’s observations. Keep the body filled, without loops, narrow strands or holes. Paint the 2D crests on the crown and curl the ink washes around its sides. Orbit reveals side surfaces, changing silhouettes and occlusion. Preserve missing levels.
- Use the pair in live tasting, owner review, authorized public review and eligible fixed-example hover previews. Keep the existing Full wheel, view tabs, inspection controls and access rules. The prototype’s comparison layout and score editor serve only to demonstrate the two drawings.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tasting-profiles` gains the selected 2D and 3D artwork, data correspondence, synchronized inspection and recovery requirements for Cloudy Mountains.
- `tasting-styles` requires the existing Cloudy Mountains hover journey to show the same artwork with its fixed sample.

## Impact

Extend the existing `cloudy-mountains` design under `frontend/src/design-system/wheels/designs/CloudyMountains/profile/`. The registry, named wheels and permanent wheel catalog are in place. Sea of mist changes how the two projections look for every publication resolved to that design. Keep the existing revision 4, artwork version 1, TeaWheel composition, published colors and Full wheel. No new design ID, edition, dependency, API, backend, storage, flag, entitlement or deployment change is needed.

Reuse `wheels/rendering/scene.ts` for geometry, localized labels and the initial camera, and `profile/projection/paint.ts` for the shared drawing pass. Preserve the public contracts of `ProfileWorkspace`, `ProfileScene`, `ProfilePanel` and `WheelPreview`. Verify the same production artwork in the existing wheel catalog row and typed stories, then run frontend, design and gateway checks. Keep the selected prototype until parity is established.

**Parallel implementation.** No outstanding wheel migration is required. This change owns the design’s private profile module, camera registration, cloud integration in the shared painter, related examples and tests, and final cleanup of `frontend/stories/CloudStudiesPrototype/`. After the shared inputs are verified, the plan and volume helpers can proceed independently. One frontend writer integrates shared files.

Coordinate `ProfileScene`, `useStage` and shared disk edits with `add-tasting-history-profiles`. Its in-progress history still and inspector consume the same overhead drawing and must stay lightweight. Leave history data and UI to that change. Serialize painter, registry and scene-story edits with `trace-consecutive-aromas-in-3d`, which owns any connecting lines. Coordinate shared documentation and workspace stories with `refine-tasting-scroll-panels` and `add-tasting-history-calendar`. None of these changes is a prerequisite for the isolated cloud geometry.
