# Tasks

## 1. Shared strength editor

Packet 1 owns `frontend/src/design-system/wheels/interaction` and editor adapters under `frontend/src/design-system/`. It requires the editor contract in Design and the two delta specs. Record unit and Storybook results for each editor surface.

- [x] 1.1 Add the optional activation mode. Check the default mode, hold, short tap, cancellation, digit shortcuts and focus return.
- [x] 1.2 Connect compact lists and the Ink currents dialog to the shared editor. Check the same behavior and check Escape keeps the dialog open.

## 2. Live tasting controls

Packet 2 owns `frontend/src/features/tasting/components/`, locale resources and permanent live tasting stories. Develop against the editor contract in Design. Integrate after packet 1. Record the story IDs, gesture results and layout captures.

- [x] 2.1 Add the draft-scoped checkbox and selections hint with shared controls. Check the text in English, Ukrainian and Czech. In wide member Details, check that Track strength sits directly above Track infusions between the Notes and Brewing rules.
- [x] 2.2 Pass the activation mode to all live aroma surfaces. Check both modes, saved strengths, independent infusion tracking and the default after reload.
- [x] 2.3 Add permanent desktop and phone tasting stories. Compare checked, clear and slider states with the selected revision. Check focus and the empty selections state.

## 3. Integration and prototype handoff

The coordinator owns integration, canonical task updates, lifecycle actions, catalog edits and verification. Start after packets 1 and 2. Record the checked commit, commands, results and any gaps.

- [x] 3.1 Run `npm run verify:design`, `npm run verify:frontend` and the affected gateway tasting journeys. Check guest and member drafts, edition changes and pending save.
- [x] 3.2 Link the verified permanent story from the Tea Room Wheel tab. Check the localized links, search and alphabetical order on desktop and phone.
- [x] 3.3 Remove the disposable story and its exclusive catalog entries and checks after the replacement passes review. Run `npm run build-storybook` and `npm run test:storybook -- wheels/`.

## Workflow follow-up

- Sync and archive the change after Apply and verification.
- Run the local pull request checks on the final commit.
- Merge after the required checks and approvals pass. Update local main after merge.
