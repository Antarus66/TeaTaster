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
