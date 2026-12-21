# Proposal

## Why

Straight captions follow the wheel at just one point, so the ends of longer words drift away from the ring. Lower captions also appear upside down. Curved lettering keeps words centered in their bands and larger family names make the wheel easier to scan.

## What Changes

- Adopt the selected **Option C · Larger families**, revision 1, Storybook ID `pages-prototypes-curved-labels--c`.
- Apply **Option B · Regular** (family weight revision 1, `pages-prototypes-family-weight--b`) to top-level names only. Their larger size already distinguishes the family band.
- Curve family names, nested subgroup captions and taste or texture words along concentric arcs. Keep the lower half upright and enlarge only top-level family names.
- Preserve the straight radial outer aromas and inner character words, wheel geometry, colors, hit areas and selection behavior.
- Use the same typography in live, saved and shared wheels in English and Ukrainian on desktop and phone.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `aroma-tasting-layout` distinguishes curved captions from radial words in the printed wheel overview.
- `tasting-wheel` defines consistent arc placement, emphasis and legibility across live and read-only views.

## Impact

Extend the shared design system with an SVG arc label and permanent typed stories before integrating it into AromaCircle. Verify live and review stories, browser journeys and visual references, then retire the temporary comparison. No catalog, stored record, API or dependency changes.
