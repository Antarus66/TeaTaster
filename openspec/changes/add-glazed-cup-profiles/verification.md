# Glazed Cup implementation review

## Ownership and contracts

The frontend design system owns drawing and input. The existing tasting and review features supply data and permissions through ProfileWorkspace. Shared models retain ownership of angles, intensity, planes and revision resolution. No server, schema, API or feature decision changes are involved.

- **Readability.** Keep the artwork decision at the painter and separate the well, ribbons and lifecycle. ProfileScene already has seven files, so new drawing modules and tests belong under design-system/profile.
- **Predictability.** Derive display values from the same immutable points and projection as the accessible controls. Keep true heights across gaps and limit the strongest observation rule to decorative pigment.
- **Cohesion.** Reuse the disk, ProfilePanel, CameraControls, InfusionMarkers, Alert and Button with existing localization and tokens. Keep resource disposal with the drawing owner.
- **Coupling.** Only the lazy renderer depends on Three.js. Gallery tiles and 2D use pure numeric inputs. The page stories use production components and an independent local fixture.
- **TypeScript.** Use explicit type imports and aliases, read-only points and tagged selections. Narrow optional infusion numbers and rendering failures. Keep browser effects out of model code.

## Dependency inventory

Node 24.17.0, clean npm ci. Runtime three 0.188.0 uses the MIT license reproduced in frontend/public/third-party.txt. Development declarations use @types/three 0.188.0. Include this runtime in the next root distribution inventory maintained by protect-proprietary-source-code. No vendor assets or remote requests.

## Shared scene checks

- The isolated Pearl trails worker compared the 704 px well and four filtered 160 px renders with the study byte for byte in Chromium with WebGL disabled. The reference returned 39 marks. A dense 136-pigment check bounded the texture at 209 px. The Glaze ribbons worker verified numeric camera alignment, rendering in Chromium and a single context loss callback.
- The combined projection, profile controller, scene, workspace and gallery run passed 79 tests and TypeScript. A Chromium run on port 6049 checked reversal mid-lift, keyboard rotation, simulated context loss, return to the 2D plan and successful retry with infusion 3 retained. The plan made no Three.js requests. The hover illustration completed both projections and stopped on leave with no Three.js or API requests. Reduced motion kept the tile still.
- Inspected organisms-profile-scene--pearl-trails and --glaze-ribbons (39 points and six tower levels), --cup-dense (129 points, 20 levels), --cup-sparse (12 points, two levels), --cup-session (five, unnumbered), --cup-empty, --cup-recovery with retry, and --flowing-hues-profile and --flowing-hues-tower (32 points). Also checked organisms-profile-panel--table, templates-profile-workspace--member and organisms-style-gallery--flowing-hues. Kept the shared header, paper, accessible panel, camera, wheel edition and keyboard handling.

## Page comparisons

The 6049 integration catalog uses the production workspace and a local six-infusion fixture. Compared the two 6024 prototype stories at 1440 × 900 and 390 × 844 in English and Ukrainian with pages-review--pearl-trails and pages-review--glaze-ribbons. Rechecked Czech at 320 × 740 and 1440 × 900. Each plan and tower had 39 observations and a fitted width, with six numbered controls only in the tower. The well, curling pigment, wheel bearings, gaps and glossy ribbon edges match the selected references. Corrected the initial low labels by leading from the strongest visible pearl and clearing the printed rim. Production retains its localized labels, accessible controls and independently scrolling panel, including the larger mobile number targets.

Tested pages-live-tasting--pearl-trails (member, picker available), pages-live-tasting--glaze-ribbons (guest, picker hidden), pages-review--pearl-trails (owner) and pages-review--public-glaze-ribbons (public revision only). Keyboard and emulated touch traced five Moss observations, focused one cell and returned to all 39. No API requests or page errors occurred in these offline examples. Device keyboard testing remains outside the browser emulation.

Independent review found a cold-import zoom reset. The motion clock now holds its current pose while the module loads, verified by the interrupted request test and new reduced-motion tests from the full wheel and a zoomed plan.

## Gateway parity

All four cases in browser/profile/profile-parity.spec.js passed on the local isolated gateway, including tracked and session Glazed Cup. Exact comparisons cover the marks canvas and, for the glazed tower, a nonempty rendered layer composited with the marks. The tracked fixture retains a 1 to 3 gap and adds an adjacent 3 to 4 pair. Saving, opening the owner result, reloading and visiting the shared result produced identical images and intensity descriptions. Saved groups and scores matched the input.

Architecture inspection passed for 763 sources. The existing stage and motion hooks retain one shared timing, input and resize lifecycle for every wheel. The Glazed Cup functions with length advisories keep related label drawing, the per-pixel enamel calculation and renderer cleanup together. The design system owns those routines. They have separate tests for coordinates, pixels and disposal. No lint disable or architecture exemption was added.
