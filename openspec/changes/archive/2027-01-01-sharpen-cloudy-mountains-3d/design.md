# Design

## Context

The selected reference is **A · Ink rim, revision 1**, story `tea-views-mist-rotation--a`, in the sibling checkout `../tea-taster-mist-rotation` at [37a26fca](https://github.com/Antarus66/TeaTaster/tree/37a26fca/frontend/stories/MistRotationPrototype). Its exclusive directory is `frontend/stories/MistRotationPrototype/` with the story, MistRotation component and CSS, useOrbit, geometry, material and renderer. Preserve the shared glazedCup fixture, projection, disk, markers and controls. The prototype uses six infusions and 39 readings. Compare this exact sample independently of the current eight-infusion Dian Hong showcase.

[Desktop, English](references/desktop-en-a-home.png) · [Phone, Ukrainian](references/phone-ua-a-home.png) · [During drag](references/held-a.png)

| Top | Side | Underside |
| --- | --- | --- |
| ![Painted top](references/pose-a-Top.png) | ![Plain side](references/pose-a-Side.png) | ![Plain underside](references/pose-a-Below.png) |

## Goals / Non-Goals

Match the cloud surfaces and line weight at equivalent scale and pose. Keep the responsive production stage, numbered leaders, table, accessible camera controls and phone gestures. Retain the tilted wheel below the stack, measurement overlays above the clouds and the normal fade during lift. The study's Points toggle, angle presets, extended tilt and isolation of a single bank are for inspection. Keep production selection dimming, tilt limits, Names, Infusions, keyboard, reset and read-only behavior.

## Decisions

1. **Cohesion.** Keep geometry, texture, contour and lighting inside the Cloudy Mountains design-system profile. Build welded, smoothly joined meshes from existing billows per populated level and reuse them through orbit. Continue using the pinned model, strengths, actual level heights and versioned colors. Increasing the CPU draft limit alone retains the side painting and adds per-frame raster work.
2. **Readability.** Separate the mask from the lighting. Use the reviewed orthographic view, cool shading and expanded back-face ink edge (about 1.18 CSS pixels). Paint the existing crests once into a filtered top projection. Remove the wrapped strip. Multiply smooth ramps for local upward normal (0.52–0.87), height above bank center (6–20 model units) and sine of camera elevation (0.06–0.24). This preserves the shallow default view while excluding steep shoulders, the lower half and views from below. A camera-only fade would still paint vertical sides when tilted.
3. **Predictability.** Allocate an antialiased surface at stage size times device density capped at 2×. Resize only on actual size or density changes. Ignore draft quality requests from drag and lift. Reuse resources and coalesce redundant pointer frames under load. Keep the same projection for drawing and picking. Verify fixed-pose pixels before and after release with identical viewport, scale and device.
4. **Coupling and TypeScript.** Keep lazy loadRelief and typed Geometry, Labels, Selection and Projection inputs. Adapt the renderer behind the existing callable Relief boundary, compositing its WebGL2 canvas into the 2D context synchronously before marks. Add explicit disposal to the internal handle. Verify the adapter with a real frame and a disposal test before changing useStage and StyleGallery/WheelPreview/journey.ts. Update both consumers and typed doubles together. Avoid render-time allocation in React, stale async loads and casts. Release textures, geometry, materials and listeners on replacement, cancellation, failure and unmount. No story imports in production.

## Risks / Trade-offs

- Dense sessions increase GPU memory and compositing cost. Profile sparse, dense and widely separated levels on desktop and phone, including repeated transitions. Bound caches to the active scene. Compare dimensions and visible detail during sustained movement.
- WebGL2 can fail or lose context. Use the existing localized 3D failure and retry path, preserving the independent plan, table and current tasting. Restore the still preview on gallery failure or cancellation. Preserve reduced motion.
- Verify the mask with two contrasting crest textures at identical poses. Compare only the cloud surface, holding lighting and outline fixed. Expect a positive difference on top and zero difference on side and underside, including steep faces viewed obliquely. Test extreme angles in the renderer harness. Review different GPU outputs visually against these references.
- Keep the original story accessible until a verified production ProfileScene story is linked from Cloudy Mountains → 3D. Coordinate retirement with PR #26 even if its branch is still separate. Rollback restores the prior renderer and both callers together without a data migration.
