# Proposal

## Why

Ink currents squeezes each subcategory into the width of four aromas over dense brush strokes. At a wheel diameter of 840 px that leaves about 33 px for the entire name, falling to 14 px on a 358 px phone wheel.

## What Changes

- Adopt **A · Flowing labels**, revision 1 of Storybook story `tea-views-ink-currents-labels--a` at `f3775ff6`, selected during Explore. See the [approved views](design.md#selected-design).
- Give each localized subcategory a pale band that follows its ink current. Keep the central illustration, outer family names and published colors.
- Above 620 px of measured wheel diameter, place names on the inner curves and keep all 128 aromas in the reference wheel directly accessible.
- At 620 px and below, extend the bands to the rim. Activating one opens its four aromas in a paper dialog. A dot marks a group containing a visible pick. Only individual aromas change a tasting.
- Cover guest preview, live tasting and read-only results on the grouped TeaWheel Full wheel. Preserve other drawings, TeaRoom inner rings, historical edition identity, miniature views and both profile modes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tasting-wheel` — Define readable Ink currents subcategories, diameter-dependent access to their aromas and continuity of selection and inspection.

## Impact

The frontend design system owns the Ink currents renderer and AromaCircle interaction boundary. Reuse shared typography, theme, dialog, button, focus and strength behavior. Existing tasting and result screens supply the same published tree, locale, picks, permissions and callbacks. No API, persistence, palette, release or dependency changes are required.

Keep the chosen study in the Ink currents **Wheel** tab until permanent production stories cover it. Compare both sizes against the approved captures and verify the catalog, accessibility and gateway journeys before retiring the study.

**Parallel implementation.** There is no prerequisite change. This change owns `frontend/src/design-system/wheels/designs/InkCurrents/wheel/` and the Ink currents interaction in `organisms/AromaCircle/`. Verify these together before integrating live and review stories. Serialize edits to `frontend/stories/wheelCatalog/data/editions.ts` and `frontend/.storybook/wheels/` with `add-taste-profile-infusion-controls`. This change owns only the Ink currents Wheel entry. The 2D controls and the profile work in `add-sea-of-mist-profiles` and `use-veined-paper-for-lotus` can proceed independently. Preserve the existing catalog, named wheel and edition contracts.
