# Proposal

## Why

Every time a member enters tasting, the review can replace their work even when no agreement is needed. Closing it only affects that mounted page.

## What Changes

- Use the selected `pages-prototypes-terms-update--b`, revision 1. Show a small dismissible note in the desktop corner and below the phone workspace. Open the reader on request.
- Remember dismissal for the signed-in member and published version across visits and devices. Keep registration and mandatory renewal separate.
- Extend the negotiated terms review with a dismissal action. Record no acceptance from viewing or dismissing it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `terms-acceptance` gains a non-blocking, dismissible notification for informational releases.

## Impact

Accounts owns Django terms decisions, a migration, the authenticated dismissal operation and React session presentation. Regenerate and verify the shared API types and validators for review and dismissal. Reuse shared legal controls and test the design system and tasting in Storybook and through the gateway.

**Parallel implementation.** No prerequisite change. Serialize edits to generated contracts, the migration leaf, shared styles and translations. Preserve the document manifest from publish-legal-information and account access from implement-account-data-management. Changes to wheel artwork and deployment may proceed independently.
