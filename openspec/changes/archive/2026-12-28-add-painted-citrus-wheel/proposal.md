# Add the Painted Citrus wheel

## Why

Tasters want a legible, illustrated wheel that feels like a botanical print on warm paper. The chosen Citrus study combines a peeled orange and two dried persimmons with a complete tea vocabulary.

## What Changes

- Add **Citrus** as a separate versioned wheel. Use the approved **A · Painted Citrus**, `pages-prototypes-painted-wheel--e`, Full wheel reference. Preserve the existing Quiet and Painted studies and other editions.
- Publish the independent 16 families, 44 subgroups and 136 aromas, including 12 fresh fruits, with English, Ukrainian and Czech labels and stable aroma identities.
- Keep the warm paper, transparent family washes, serif family captions, fine dividers and fruit illustration. Retain the desktop radial choices and compact subgroup overview with an accessible list.
- Pin the drawing and hierarchy through draft recovery, save, private review and public review. Preserve existing intensity, grouping, filtering, wheel switching, authorization and privacy behavior.
- Use **01 · Orange peel** for both Taste profile and Taste evolution 3D. Show separate filled citrus segments from above. In 3D weave a common mesh through all the leaf tips on consecutive populated layers. Isolate a single aroma when tracing. Keep the fruit, measured points and accessible tracing consistent across views.
- Offer Citrus as a free choice wherever the wheel picker is enabled. Preserve the current default, picker flag and explicit administrator decisions.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `wheel-catalog` gains a separate Citrus publication with stable membership and historical lookup.
- `tasting-wheel` gains the approved print, selection and inspection behavior in live and historical Full wheel.
- `aroma-tasting-layout` defines the wide and compact Citrus arrangements in the current workspace.
- `tasting-profiles` adds the paired Orange peel projections, preserving strength, infusion gaps, tracing and camera behavior.

## Impact

Django `tea.features.wheels` owns the edition, seed and publication. The frontend design system owns the wheel, both projections, family browser and gallery thumbnail. Tasting, review and sharing use the same pinned hierarchy. Keep the existing v2 resources and save fields. Verify current and pinned wheel reads, saves and retries, owner detail and public detail through strict `npm run api:verify` with the cases in the design. Include design system Storybook coverage, design verification and gateway journeys.

**Parallel implementation.** Reference checks can start immediately. Integrate the verified hierarchy, family browser, revision 3 dispatch and legacy specification scoping of `add-flowing-hues-wheel` before editing the common paths. Citrus owns its own seed, publication and print. Serialize edits to wheel validators, gallery, migrations and profile geometry after that change. Coordinate public field checks with `complete-sharing-privacy` and generated client changes with `implement-account-data-management`. Production release and monetization remain separate decisions.
