# Tasks

## 1. Establish the shared wheel behavior

Start here. The design system owns the wheel and its interactions. No other OpenSpec change blocks this group. Keep the shared presentation, illustration and focus edits together until their tests pass.

- [ ] 1.1 Review the component API, tokens and existing stories against [revision 1](design.md#selected-design). Record reuse of the wheel font, ink, focus, selection, Button and PaperDialog in the component documentation. Verify any missing shared behavior in a typed design system story before consuming it.
- [ ] 1.2 Resolve the eligible Ink currents drawing and grouped outer tree in the shared wheel presentation. Add unit cases for 0, 619, 620 and 621 px, a temporary style, pinned editions and fallbacks for inner rings, mixed trees, locked wheels, miniatures and projections.
- [ ] 1.3 Draw the curved, paper-backed bands from the published family layout. Verify order, alignment, colors and stable outer positions in geometry tests and a typed Organisms/Aroma circle story. Check that the detailed reference exposes 32 passive groups and 128 direct choices with no overlapping hit areas.
- [ ] 1.4 Build the compact group dialog and selection marks with shared components. Cover empty, selected, focused, long-label and read-only states in permanent stories. Test localized group names, four 44 px targets in the reference dialog, pressed and non-color feedback, selection removal and the absence of duplicate wheel controls.
- [ ] 1.5 Integrate touch targeting, focus return and strength gestures. Test Enter, Space, taps, hold, keyboard strength entry, scrolling, pointer cancellation, Escape, resize, language and artwork changes. Verify that navigation never edits data and one aroma action produces one update.

## 2. Verify the consuming views

After group 1, live tasting and result coverage can proceed independently in their own page stories and browser tests. Coordinate changes to the common catalog and wheel checks through one editor.

- [ ] 2.1 Exercise guest preview and editable Live tasting with the production circle and deterministic local data. Verify access rules, no draft on group open, tracked and untracked picks, chip removal and strength retention across infusion and view changes in the affected gateway journeys.
- [ ] 2.2 Cover private and shared Review with a pinned edition. Verify read-only inspection, individual and All infusions filters, unset strengths and original localized labels after a catalog update. Confirm unchanged TeaRoom inner rings and unchanged Watercolor 2D and Brush wakes 3D projections.
- [ ] 2.3 Run `npm run storybook` from `frontend/` and compare the permanent stories with [the selected views](design.md#selected-design) at 1440 × 900 and 390 × 844. Inspect English, Ukrainian and Czech, 320 px width, the threshold on both sides, fallback fonts, focus and hover. Record clipping, contrast, group boundaries and any deviations under the verification guide.
- [ ] 2.4 Link the verified permanent story under Ink currents → Wheel in the Reading pane and update `.storybook/wheels/` checks. Keep the selected prototype reachable. Run `npm run build-storybook` then `npm run test:storybook -- wheels/`. Verify alphabetical order, search and direct links with locale and arguments on desktop and phone, including existing 2D and 3D destinations.

## 3. Complete integration and retire the study

Wait for both consuming views and the verified catalog replacement.

- [ ] 3.1 Run `npm run verify:design`, `npm run verify:frontend` and the affected live, saved and public gateway journeys. Review visual differences without replacing baselines to pass checks. Record the owner, boundaries, readability, predictability, cohesion, coupling, TypeScript decisions, results and any gaps.
- [ ] 3.2 As the final Apply step, remove only `frontend/stories/InkLabelsPrototype/` and its exclusive temporary catalog entries and checks. Retain the screenshots, shared fixtures and verified permanent story. Rebuild Storybook, rerun the wheel checks and affected verification, and record working replacement links and results for desktop and phone.
