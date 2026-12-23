# Proposal

## Why

The design skill asks for eventual cleanup without assigning a trigger or owner. Rejected Storybook options can linger indefinitely, while removing every option at selection would lose the interactive reference for implementation.

## What Changes

- After an explicit pick, immediately remove rejected variants and their exclusive fixtures, even if the user stays in Explore. Keep the chosen story working at its original URL.
- In Propose, preserve the approved revision, screenshots and interaction details independently of the temporary story.
- In Apply, compare permanent production stories with the approved prototype. Require successful verification before removing the last mockup and its remaining exclusive files.
- Check for leftovers before Archive. Restrict every check to the current design decision.

## Capabilities

### New Capabilities

None. This change updates local agent instructions only.

### Modified Capabilities

None. Existing production catalog and design verification requirements remain unchanged.

## Impact

Affects the project’s OpenSpec design, proposal, implementation and archive skills, including parallel implementation. No application changes, new dependencies, CLI hooks or retroactive deletion of existing mockups.
