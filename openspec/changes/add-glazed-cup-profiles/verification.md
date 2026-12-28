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
