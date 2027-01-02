# Tasks

## 1. Shared wheel interaction

The design system packet owns `frontend/src/design-system/wheels/`, `AromaCircle/` and `FamilyBrowser/`. It starts first. Read the selected design, both delta specs, the component API and the existing intensity slider story.

- [x] 1.1 Route the resolved aroma activation to one editor. Check click, tap, Enter, Space and the direct digit shortcuts.
- [x] 1.2 Reuse the shared slider, position it near the opener and restore focus on Escape. Check edges, retargeting and dialog dismissal.
- [x] 1.3 Update the affected wheel and list stories. Show a new pick, a rated pick, zero and dismissal with local fixtures.

Record the final callback contract, the story IDs and the focused interaction results. The tasting packet uses that contract.

## 2. Live tasting

The tasting packet owns `frontend/src/features/tasting/`, the live Selections copy and `frontend/stories/tasting/`. Start after group 1 passes. Read the approved design, shared callback contract and draft selection tests.

- [x] 2.1 Add each pick once in its active group. Check repeat activation, untracked tasting, persistence failure and draft changes.
- [x] 2.2 Remove the hold instruction from the Selections panel. Check the wheel and compact list on desktop and phone.
- [x] 2.3 Add permanent live stories. Check the approved interaction with an unset pick, an explicit 4, cancel and chip removal.
- [x] 2.4 Review owner boundaries, the four quality decisions and TypeScript contracts. Record the checks and gaps.

Check English and Ukrainian on desktop and phone. Use a standard production wheel and a compact list. Keep the dialog and list examples in the shared wheel stories.

## 3. Journeys and integration

The journey packet owns the affected tests under `frontend/browser/tasting/` and `frontend/.storybook/wheels/`. It can draft cases from the deltas while group 1 runs. Run the tests after group 2 passes. Read the two delta specs and the existing intensity, edition and catalog tests.

- [x] 3.1 Check the live gateway journeys for first pick, reactivation, scoring, cancel, zero, removal and infusion changes.
- [x] 3.2 Check the compact Ink currents dialog, grouped mobile lists, legacy inner choices, locked drafts and read-only review.
- [x] 3.3 Compare the live Storybook stories with the approved option. Record the rendered results and any visual differences.
- [x] 3.4 Run `npm run verify:design` and `npm run verify:frontend`. Record the results and the affected gateway journeys.
- [x] 3.5 Link the permanent story from Tea Room → Wheel. Remove the prototype and its exclusive link after checking the replacement.
- [x] 3.6 Rebuild Storybook. Run `npm run test:storybook -- wheels/`. Check the catalog search and links on desktop and phone.

The coordinator integrates the packets, updates these tasks and records the evidence. The coordinator owns the catalog change and prototype removal. Changes to shared editor code run in order because the feature uses the editor contract.

## Workflow follow-up

- Keep the proposal pull request open through Apply, verification and archive.
- Run the local pull request checks on the final commit. Follow the repository merge and local `main` procedure.
