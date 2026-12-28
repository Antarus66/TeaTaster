# Give Minimalist the Flowing hues wheel

## Why

Tasters need to see how individual aromas belong together before making a pick. The approved independent wheel makes every subgroup visible, gives Fresh fruit a more balanced share of the circle and preserves the appearance of earlier tastings.

## What Changes

- Adopt **10 · Confluence · Flowing hues**, Storybook `pages-prototypes-glaze--j`, as the next artwork for **Minimalist**. Keep the muted botanical colors, gently winding transitions within each family, white glaze only between families and the central swirl when browsing all families.
- Publish **16 families, 44 subgroups and 136 aromas** in English, Ukrainian and Czech. Fresh fruit now has 12 aromas. The earlier 144-aroma publication stays available to its drafts and saved results.
- Show the full hierarchy on wide wheels. On compact wheels keep the family and subgroup names visible and the aromas reachable in a companion list. Opening a group only changes the view. Keep the existing individual picks, intensity and infusion controls.
- Preserve T room, Lotus folio and their historical artwork. Leave gallery behavior, availability, pricing, default selection policy, feature flags and release decisions to their existing owners. Preserve the separate Tea Garden and Porcelain studies.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `wheel-catalog` publishes the revised Minimalist hierarchy and protects earlier publications and local edits.
- `tasting-wheel` defines the approved artwork, selection feedback and read-only inspection, and scopes the existing print treatments to their original artwork.
- `aroma-tasting-layout` distinguishes the printed wheel from the glazed overview and places subgroup browsing alongside the existing selections.

## Impact

Django `tea.features.wheels` owns the data and publication. The frontend design system owns the wheel and group controls. Tasting, preview, profile and review consume the same pinned tree. Verify v2 current and pinned wheel reads, creation and retry, owner detail and anonymous review through strict `npm run api:verify`. Preserve save fields and the public disclosure boundary.

**Parallel implementation.** Integration requires `select-versioned-tasting-wheels` with reusable memberships, pinned artwork and the verified Minimalist v1 baseline. Its archive is on the wheel integration branch, pending integration into this checkout. Reference and geometry tests can start independently. This change owns `backend/tea/seed/`, the Minimalist publication in `backend/tea/features/wheels/` and `frontend/src/design-system/organisms/AromaCircle/` for this revision. Serialize migrations, artwork checks, gallery fixtures and generated files with `manage-wheel-availability`, which owns visibility and offers. Coordinate public checks with `complete-sharing-privacy` and generated client updates with `implement-account-data-management`. Deployment and rights review remain separate. See [design and visual references](design.md) for the handoff.
