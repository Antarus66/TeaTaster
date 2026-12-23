# Proposal

## Why

The guest tasting panel puts sign-in beside the local draft explanation. Give the draft its own guidance and the provider actions a clear position at the bottom of Details. The header chooser should feel at home beside the hanging scrolls.

## What Changes

- Adopt **A · Washi sheet**, story `pages-prototypes-tasting-sign-in--a`, revision `ee9defc7f4fb`. The [approved captures](design.md#approved-reference) preserve the design.
- Move guest sign-in to a dedicated footer in the editable tasting Details panel. Place the local draft note separately above it. Each icon starts sign-in with its provider directly.
- Give the shared sign-in chooser a flat paper surface with a plum-branch ink wash. Show Google, Facebook and GitHub icon buttons in that order in both locations. Give each action a localized accessible name and hover and keyboard-focus tooltip.
- Reuse the Django provider flow and preserve draft ownership, recovery and explicit Save behavior.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `account-access` defines provider selection, chooser entry points and authentication recovery.
- `aroma-tasting-layout` defines the guest Details note and provider footer.
- `atomic-components` defines the reusable paper dialog and provider control composition.

## Impact

Frontend only. Add shared controls and permanent Storybook examples before wiring the session chooser and the tasting footer. Cover both locales and update the browser journeys that currently use the guest Save prompt.

**Parallel implementation.** No hard prerequisite is known. This change owns the auth overlay, provider controls, `components/session.tsx`, the guest branch of `components/Save.tsx` and their stories and auth journeys. `refine-tasting-view-tabs` owns the profile tab strip, workspace header alignment and its view-switcher journeys. The controls can be built independently. Coordinate edits to locale files, design-system docs, live stories and visual references. Integrate and review the combined phone layout and header when both changes land. `harden-production-deployment` owns the production proxy, session cookies and callback configuration. Both changes rely on the current provider POST and return contract. Recheck the frontend entry points through the production proxy after both changes land.
