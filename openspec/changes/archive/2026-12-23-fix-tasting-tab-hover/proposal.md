# Proposal

## Why

Hovering a tasting view tab paints its entire 44 px target. The tint covers the fine line beneath an inactive tab and extends below the selected tab’s green underline.

## What Changes

- Adopt [A · Soft wash](evidence/desktop.png), revision 1, story `pages-prototypes-tasting-tab-hover--a`. See the [approved screenshots](design.md#approved-reference).
- On hover, give an inactive Full wheel, Taste profile or Taste evolution 3D tab green text and a light translucent green wash ending just above the baseline. Leave the selected tab visually unchanged.
- Preserve the full touch and click area, visible keyboard focus, responsive layout and independent Table and Infusions tabs.
- Verify the shared control in permanent Storybook examples for live tasting, owner review and public review in English and Ukrainian.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `atomic-components` defines how the shared header tabs distinguish hover from selection and keep the baseline visible.

## Impact

Only the header placement of [Tabs](../../../../frontend/design-system/Tabs.tsx) changes. Its API, theme tokens, page layout, labels, wheel artwork and data stay unchanged.

**Parallel implementation.** No hard prerequisite is known. This change owns the header rules in `frontend/design-system/ProfileControls.module.css`, tab documentation, the Profile controls story and its Playwright checks. Test preparation can proceed independently against the existing tab roles. Verify the shared control before comparing the page stories. Reuse the Live tasting and Review fixtures unchanged. `extend-selected-wheel-segments` owns the wheel and its page examples, `harden-private-api-and-translations` owns dependency files and API fixtures, and `harden-production-deployment` owns deployment checks. No shared source edits are expected. Run catalog builds sequentially if using the same checkout.
