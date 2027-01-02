# Proposal

## Why

A taster needs to see the current infusion before adding aromas. Direct number entry can create gaps during a tasting.

## What Changes

- Start new drafts at infusion 1 with Track infusions checked.
- Place the read-only number between minus and plus in Selections. Navigate recorded infusions and allow one empty infusion after the last recorded number.
- Show the tracking checkbox in Tasting details above a horizontal divider. Add 12 CSS pixels of space above and below the divider.
- Show “No aromas selected” in the current group while it is empty.
- Offer **Next infusion** when the current infusion has an aroma and a new number is available.
- Use approved Storybook option A, revision 3, `pages-prototypes-infusion-flow--a`. Center the bordered button between two rules with 12 CSS pixels above and below.

## Capabilities

### Modified Capabilities

- `infusion-selection` covers the default, navigation, empty group and next action.
- `aroma-tasting-layout` places the step controls in the existing responsive workspace.
- `tasting-drafts` sets the tracking default for drafts that start from the guest home.

## Impact

The frontend tasting feature owns draft defaults and live navigation. The design system supplies the step controls, ruled group and bordered button. The draft format, submission API and assignment matrix retain their existing contracts.

**Parallel implementation.** This change has no known prerequisite change. The design system and draft initialization can proceed independently. Live navigation and panel integration follow the shared control contract. The coordinator owns integration and the permanent page stories. Deployment proposals share the verification environment. Use separate worktrees and Compose projects for concurrent checks.
