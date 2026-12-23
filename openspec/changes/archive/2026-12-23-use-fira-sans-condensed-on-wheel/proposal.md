# Fira Sans Condensed for the tea wheel

## Why

The current wheel depends on installed fonts, so narrow labels can look different across devices. A locally supplied condensed family gives English and Ukrainian labels consistent letterforms across the wheel.

## What Changes

- Adopt option B, revision 1, Storybook `pages-prototypes-wheel-type--b`. Use Fira Sans Condensed across every wheel ring, including category arcs and individual flavors.
- Apply the shared wheel font to guest previews, live tastings, saved reviews and public results. Keep the typography outside the wheel unchanged.
- Preserve the existing label sizes, weights by role and state, curved and radial placement, wheel dimensions, versioned colors and selection behavior. Keep the currently approved subgroup weight on the target branch.
- Verify the local font and fallback in permanent Storybook and browser tests across both languages and sizes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `design-tokens` — Define the shared wheel family and offline fallback behavior.
- `frontend-compatibility` — Specify consistent wheel lettering across viewing contexts while retaining the fitted layout.

## Impact

Frontend design-system font files, licensing, wheel token and generated CSS, catalog stories, rendered-font checks and reviewed visual references. No changes to data, wheel versions, routes or backend services.
