# Add Cloudy Mountains as a separate free tea wheel

## Why

Tasters want the same familiar aromas in a lighter ink-on-paper drawing. A separate wheel lets them choose that drawing and see it again when they return to a tasting, while everyone else keeps their current default.

## What Changes

- Add **Cloudy Mountains** as an independently selectable, published free wheel. Keep Glazed Cup as the initial default and preserve each installation’s valid configured default, availability decisions and picker flag.
- Use **A · Quiet** colors with the illustration size and soft fade of **B · Morning mist**, Storybook `pages-prototypes-cloudy-mountains--b`, export B, selected revision `morning` in [the visual handoff](design.md). Keep the product name **Cloudy Mountains**. Show the selected ink landscape once at the center, with soft edges fading into warm paper. Keep clear botanical colors at the rim, curved family headings, radial labels and small selection marks.
- Reuse the stock Glazed Cup identities, order and translations for 16 families, 44 subgroups and 136 aromas. Keep the individual aromas available through the existing family browser when the wheel is compact.
- Carry the drawing through existing previews, live tasting, saved and public review, and both profile views. Preserve existing panels, lists, intensity, infusion and save controls. The prototype’s surrounding page is outside this change.
- Keep older publications intact. Retain the production exclusion for Tea Room, premium preview rules and the current release policy.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `wheel-catalog` adds a fourth stock identity, independent publication and safe repeat initialization.
- `tasting-styles` includes the new choice and lets the gallery accommodate the enabled offers.
- `tasting-wheel` defines the approved artwork, selection feedback and pinned review.
- `aroma-tasting-layout` defines the compact and detailed readings in the existing workspace.
- `tasting-profiles` carries the edition’s measured angles and appearance through both projections.

## Impact

Django `tea.features.wheels` owns stock setup, publication, administration and reads. Tastings and sharing consume the pinned publication. The frontend shared wheel model and design system own the drawing, family browser, gallery and profile geometry. Shell, administration, tasting and review reuse them. Exercise `v2_current_wheel`, `v2_pinned_wheel`, `v2_save_tasting` including retry, `v2_tasting_detail` and `v2_public_tasting` through strict real HTTP in `npm run api:verify`. Preserve existing payload fields and public disclosure limits.

**Parallel implementation.** Apply on a base containing `add-flowing-hues-wheel` and `manage-wheel-availability`, verified on `main` at `52f65b0` with the 136-aroma publication, versioned reads and administrator controls. This planning checkout predates those integrated changes. Reference and geometry tests can start independently of database work. This change owns the new edition in `backend/tea/features/wheels/`, the seed command, `frontend/src/shared/models/wheel/` and the dependent artwork under `frontend/src/design-system/`. Serialize migration numbering and generated API files with `implement-account-data-management`. Coordinate public fixtures with `complete-sharing-privacy`, which owns sharing policy. Leave deployment and launch decisions to their existing changes.
