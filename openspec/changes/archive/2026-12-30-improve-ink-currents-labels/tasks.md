# Tasks

## 1. Establish the shared wheel behavior

Start here. The design system owns the wheel and its interactions. No other OpenSpec change blocks this group. Keep the shared presentation, illustration and focus edits together until their tests pass.

- [x] 1.1 Review the component API, tokens and existing stories against [revision 1](design.md#selected-design). Record reuse of the wheel font, ink, focus, selection, Button and PaperDialog in the component documentation. Verify any missing shared behavior in a typed design system story before consuming it.
- [x] 1.2 Resolve the eligible Ink currents drawing and grouped outer tree in the shared wheel presentation. Add unit cases for 0, 619, 620 and 621 px, a temporary style, pinned editions and fallbacks for inner rings, mixed trees, locked wheels, miniatures and projections.
- [x] 1.3 Draw the curved, paper-backed bands from the published family layout. Verify order, alignment, colors and stable outer positions in geometry tests and a typed Organisms/Aroma circle story. Check that the detailed reference exposes 32 passive groups and 128 direct choices with no overlapping hit areas.
- [x] 1.4 Build the compact group dialog and selection marks with shared components. Cover empty, selected, focused, long-label and read-only states in permanent stories. Test localized group names, four 44 px targets in the reference dialog, pressed and non-color feedback, selection removal and the absence of duplicate wheel controls.
- [x] 1.5 Integrate touch targeting, focus return and strength gestures. Test Enter, Space, taps, hold, keyboard strength entry, scrolling, pointer cancellation, Escape, resize, language and artwork changes. Verify that navigation never edits data and one aroma action produces one update.

## 2. Verify the consuming views

After group 1, live tasting and result coverage can proceed independently in their own page stories and browser tests. Coordinate changes to the common catalog and wheel checks through one editor.

- [x] 2.1 Exercise guest preview and editable Live tasting with the production circle and deterministic local data. Verify access rules, no draft on group open, tracked and untracked picks, chip removal and strength retention across infusion and view changes in the affected gateway journeys.
- [x] 2.2 Cover private and shared Review with a pinned edition. Verify read-only inspection, individual and All infusions filters, unset strengths and original localized labels after a catalog update. Confirm unchanged TeaRoom inner rings and unchanged Watercolor 2D and Brush wakes 3D projections.
- [x] 2.3 Run `npm run storybook` from `frontend/` and compare the permanent stories with [the selected views](design.md#selected-design) at 1440 × 900 and 390 × 844. Inspect English, Ukrainian and Czech, 320 px width, the threshold on both sides, fallback fonts, focus and hover. Record clipping, contrast, group boundaries and any deviations under the verification guide.
- [x] 2.4 Link the verified permanent story under Ink currents → Wheel in the Reading pane and update `.storybook/wheels/` checks. Keep the selected prototype reachable. Run `npm run build-storybook` then `npm run test:storybook -- wheels/`. Verify alphabetical order, search and direct links with locale and arguments on desktop and phone, including existing 2D and 3D destinations.

## 3. Complete integration and retire the study

Wait for both consuming views and the verified catalog replacement.

- [x] 3.1 Run `npm run verify:design`, `npm run verify:frontend` and the affected live, saved and public gateway journeys. Review visual differences without replacing baselines to pass checks. Record the owner, boundaries, readability, predictability, cohesion, coupling, TypeScript decisions, results and any gaps.
- [x] 3.2 As the final Apply step, remove only `frontend/stories/InkLabelsPrototype/` and its exclusive temporary catalog entries and checks. Retain the screenshots, shared fixtures and verified permanent story. Rebuild Storybook, rerun the wheel checks and affected verification, and record working replacement links and results for desktop and phone.

## Apply evidence

Work took place in `../tea-taster-wheel-legibility` on `codex/wheel-label-legibility`. The design system owns the wheel, typed presentation and dialog. Result passes the active recorded infusion through ReviewWheel. Live tasting keeps its existing editor. The gallery thumbnail stays passive. There are no API, data, permission, token or projection changes.

- **Readability.** The curve and hit paths share the same radius and angle calculations. The band and dialog each own one visual layer. AromaCircle coordinates the face, interaction and overlays.
- **Predictability.** A positive diameter, resolved drawing and complete outer hierarchy determine whether a band has a destination. The component derives marks from the visible picks. Reflow restores focus without recording a selection.
- **Cohesion.** Ink-specific components, CSS, tests and typed stories live under `wheels/designs/InkCurrents/wheel/`. The existing strength hook supports a dialog-local slider. Other callers keep the body portal.
- **Coupling.** The wheel uses the published tree, typed aroma callbacks and optional strength values. It has no feature-state or catalog dependency. Full wheel and projected views retain the same aroma IDs and angles.
- **TypeScript review.** Inspected the destination union, optional editor, missing-group fallback, tree narrowing and typed Storybook args. No unsafe cast, new dependency or lint suppression is needed.

The architecture check flags function length for review. Kept each band and each dialog together so its visible state, accessible name and action use the same inputs. The existing larger components each coordinate one boundary. AromaCircle binds the active wheel, Result supplies the current review, Current paints a family using one set of angles, and useIntensity keeps one pointer lifecycle. Extracted the curve geometry, band layer, inspection state and dialog separately.

### Selection comparison and integration

- Compared the running revision 1 story `tea-views-ink-currents-labels--a` with `pages-live-tasting--flowing-labels` before cleanup. Desktop 1440 × 900 and phone 390 × 844 matched the approved English and Ukrainian PNGs byte for byte. The English Garden flowers dialog matched its [reference](references/dialog-en.png). Czech also matched the original story at both sizes.
- Checked all 32 bands at 320, 390 and 1440 px viewport widths and 620 and 621 px wheel diameters. English, Ukrainian and Czech glyph centers stayed in the correct bands, including the fallback font at the three viewport widths. No clipping or visible collisions were observed. Compared alternate bands separately at rest and in bold with both fonts at all three viewport widths. Shared pixels were limited to faint antialiasing at the edges. Minimum ink contrast against the computed flat paper and group blends was 9.8 to 1 in detail and 7.3 to 1 in compact mode, before the paper grain. Verified passive hover, 128 detailed targets, two-column controls at least 44 px tall, scrolling on short screens and keyboard focus.
- Tested the guest preview, live tracked and untracked picks, chip removal, keyboard strength, hold, cancellation, Escape, resize, language and tree changes. Verified private and shared inspection with All and individual infusions, unset values, frozen labels, TeaRoom and both projections. Six gateway journeys in `browser/profile/style-release.spec.js` passed against the isolated mock OAuth project with the release decision enabled, including reload and distinct strengths for two infusions.
- Before retirement, built Storybook and passed all 21 wheel checks. Verified alphabetical order, search for Flowing labels, and direct links to the live wheel, component, Watercolor and Brush wakes from the Ink currents row at desktop and phone sizes with locale preserved. The selected study remained accessible alongside the replacement.
- Before retirement, `npm run verify:frontend` passed in the task checkout, including the production build and continuity checks. `npm run verify:design` passed in an isolated copy with all 1,370 frontend source files verified identical. Both passed 815 unit tests, 862 Storybook checks and 19 visual comparisons on macOS. No visual baselines changed. The architecture check passed with 216 advisory warnings across the frontend.

### Retirement

After the comparison above and the checks on the implementation in `bb709b6d`, verified that the four study files were unchanged since the proposal and had no other consumers. Removed `Bands.tsx`, `InkLabels.module.css`, `InkLabelsPrototype.stories.tsx` and `Reader.tsx` from `frontend/stories/InkLabelsPrototype/`. Removed the temporary Flowing labels · Study entry and its test expectation. The screenshots in [the selected design](design.md#selected-design), shared fixtures and all other studies remain available.

The [Reading pane](../../../../frontend/stories/wheelCatalog/data/editions.ts) links Ink currents → Wheel → Flowing labels to `pages-live-tasting--flowing-labels` and Aroma circle to `organisms-aroma-circle-ink-currents--flowing-labels`. The catalog story is `pages-wheel-catalog--reading-pane`.

- Both the development and rebuilt indexes contain 763 entries, with the original study ID absent. Reopened the live and component stories and confirmed the same PNG comparisons, dialog gestures, focus, guest preview, fallback fonts and read-only views. An initial phone tab timeout and a static preview timeout cleared on repeat after the build. All eight direct-link checks passed in both versions, including alphabetical order, search and locale at 1440 × 900 in English and 390 × 844 in Ukrainian. The unchanged Watercolor and Brush wakes links opened `pages-review--current-ink-profile` and `pages-review--current-ink-tower`.
- After cleanup, `npm run verify:source` passed. The isolated gateway passed all 14 cases covering release settings, review and profile parity with the picker enabled. The complete profile directory passed 29 cases with the picker disabled. The one skipped case requires an enabled Ink currents picker and passed in the enabled run.
- The first post-cleanup suite had one failure in the desktop header hover check after pointer exit. Merged `origin/main` at `5a25fc74` with its existing fix for the resting screenshot. The focused header tests passed three times at each size. No baselines or tolerances changed.
- On `b371b923`, `npm run verify:design` passed 815 unit tests, 861 Storybook checks and 19 visual comparisons. After its Storybook build, `npm run test:storybook -- wheels/` passed 21 checks for the catalog with 204 destinations and 173 distinct story IDs. Repeated source checks, production build and continuity all passed. No outstanding Ink currents verification gaps remain.

### Merge verification

The browser coverage check rejected the skipped disabled-picker case on `0ef02e55`. The test now uses the published Ink currents wheel as the default fixture when the picker is off. It verifies that the picker stays hidden and checks both infusions across reflow and reload. With the picker enabled, it still uses the account grant and selects the wheel in the gallery. All six style-release cases passed in each mode, including the coverage comparison, with no skips. The production implementation and coverage rules remain unchanged.

Merged the Shino studies from `41c96ca7` and reconciled the catalog totals against the combined entries. All 21 wheel checks passed with 207 destinations and 176 distinct story IDs. Reopened the live wheel, component, Watercolor and Brush wakes from the Reading pane on desktop and phone with the expected locales.
