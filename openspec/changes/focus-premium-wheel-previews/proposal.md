# Proposal

## Why

Locked samples start with a 3D image. The second wheel picker reduces the space for the illustration. Lotus folio has only one view. The stored Ink currents image can differ from the current wheel.

## What Changes

- Use the selected [A · Top tabs, revision 2](http://127.0.0.1:6137/?path=/story/pages-prototypes-premium-preview--a) on desktop and phone.
- Open each preview on Full wheel. Keep Taste profile and Taste evolution 3D above the illustration.
- Return to Choose a wheel through All wheels. Remove the second picker and reduce padding.
- Render the current Ink currents wheel with its Brush wakes projections. Give Lotus folio the same three views as Ripple pools and Mountain fan.
- Show aroma names in Taste profile. Remove the sample caption. Use the current Ink currents group labels in Full wheel.
- Allow read-only camera interaction with a fixed sample. Keep the tasting and access decisions unchanged.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tasting-styles` governs preview entry, artwork, layout, interaction and exit.

## Impact

The design system owns StyleGallery, SampleSheet and profile/styles/menu. Tasting and result screens retain their picker contract.
Reuse Dialog, Tabs, TabPanel, AromaCircle and ProfileScene. Update gallery stories, tests and browser journeys.
No API, storage, flag, entitlement, dependency or artwork version changes.

**Parallel implementation**

No hard prerequisite is known. The current branch contains the Dian Hong fixture.
Coordinate with `standardize-dian-hong-showcase` before Apply and sync. It owns sample content and captions.
This change owns the viewer, navigation and interaction rules in tasting-styles.
Serialize edits to SampleSheet, gallery stories and the three overlapping requirements. Preserve the sample content when combining them.
`use-veined-paper-for-lotus` owns Lotus surfaces. Consume its renderer without changing it.
`redesign-guest-landing`, `add-sea-of-mist-profiles` and `sharpen-cloudy-mountains-3d` retain their landing and hover work.
Keep their changes separate from the locked dialog.
