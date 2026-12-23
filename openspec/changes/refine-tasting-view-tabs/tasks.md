# Tasks

Paths below are relative to `frontend/` unless stated otherwise. Groups 1–3 can start independently. They converge before screen integration. Keep unrelated sign-in, deployment and wheel edits intact.

## 1. Shared controls and translations

No prerequisite. Own the design system, localized controls, ProfileControls story and focused checks. Coordinate shared documentation and exports with the sign-in owner.

- [ ] 1.1 Extend the header placement of Tabs using the theme. Verify independently centred text, all icons, tab-only baseline, green wash, underline, visible focus and 44 px hit targets in every state. Verify panel tabs retain their styling.
- [ ] 1.2 Supply a standalone All action using shared controls. Update both locale files and translation helpers for the new tab name and manual selection. Check pressed, disabled and translated states, keyboard navigation and form safety in ProfileControls stories, unit tests and catalog checks.
- [ ] 1.3 Document the new control contract in `design-system/Components.md`. Identify obsolete playback exports and keys for group 4 to retire once consumers move. Verify no unrelated consumers rely on them.

## 2. Manual interaction model

No prerequisite. Own profile contracts, interaction logic, shared profile fixtures and their tests. Coordinate removal of old consumer references with group 4.

- [ ] 2.1 Remove timed steps, playback events and playing state. Test that waiting beyond the old interval leaves a selected number, All and an aroma trace unchanged. Confirm no timer is scheduled for advancing infusions.
- [ ] 2.2 Verify manual number choice, repeat-to-clear, empty and untracked data, projection switching, and live return to the last explicit number. Confirm a cell or trace never changes the draft and no selection writes review data.

## 3. Geometry and drawing

No prerequisite. Own profile geometry, scene, ProfileScene stories and focused geometry and scene tests. Consume the existing group data contract.

- [ ] 3.1 Anchor tracked number 1 at height zero. Check 1 alone, 1–6, 1/3/20, a first recorded number of 3, empty input and an unnumbered session against the [height rule](design.md#decisions). Check every point, contour and wash endpoint, gap handling, unchanged plan coordinates and level 4 fallback.
- [ ] 3.2 Check camera fitting with a zero top height and verify drawing order, leader lines, hit testing and tooltips at the wheel. Exercise rotation, zoom, sparse contours, full intensity, reversed transitions and reduced motion in the scene stories and tests.

## 4. Shared workspace and panel

Requires the interfaces and focused checks from 1–3. Own the shared workspace, private and public header integration, panel, their permanent stories and tests. Take over the control exports and translations from group 1 for final cleanup.

- [ ] 4.1 Make only headers with a populated view slot borderless. Check empty slots, guest preview, loading and unavailable states. Test label centring within 1 CSS pixel, icon visibility, translated wrapping, linked panels and focus using ProfileWorkspace and its catalog checks.
- [ ] 4.2 Wire manual All, table columns, numbered layers, rows and traces in both projections. Remove obsolete playback controls, exports, strings and examples. Verify Play and Pause are absent from the DOM and accessibility tree. Test long lists, untracked data, empty states and language changes in ProfilePanel.
- [ ] 4.3 Reconcile the shared fixtures, contracts and controls. Run type checking and focused profile tests together before handing off the shared workspace to both route owners.

## 5. Current tasting

Requires 4. Can run alongside 6. Own LiveTasting and Selections stories, their interactions and `browser/profile-live.spec.js`.

- [ ] 5.1 Check guest and member examples in both languages. Verify the three tabs, first layer, manual inspection, return to editing, badges and draft preservation. Confirm changing views never commits a pending intensity or saves.

## 6. Saved and public review

Requires 4. Can run alongside 5. Own Review stories, review page tests and `browser/profile-review.spec.js`.

- [ ] 6.1 Verify the same presentation and selection behaviour for saved owner review and public links using the historical wheel. Check no private requests or editing access on public views. Exercise revocation during manual inspection and confirm all details disappear.

## 7. Combined verification and handoff

Requires 5 and 6. One integrator owns cross-route checks, catalog guide, repository README, visual references and verification record.

- [ ] 7.1 Update the user and Storybook guides and remaining accessible-name assertions. Verify live, saved, reloaded and shared profile parity, including hidden assignments and missing strengths. Retain the view animation and permission regression checks.
- [ ] 7.2 Run `npm run storybook` from `frontend/` and inspect the permanent Spring Mist examples against the [12 approved captures](design.md#approved-reference). Check 1440 × 900 and 390 × 844 in English and Ukrainian, 840 and 358 px fitted wheels, 320 px, landscape, zoom and breakpoint neighbours. Verify controls stay reachable without extra height or overflow.
- [ ] 7.3 Follow the [verification guide](../../../frontend/verification/README.md). Preserve prior differences, review each affected board and update only intentional changes. Run `npm run verify:design`, `npm run build` and the live, review and parity browser journeys against the isolated test app. Record commands, story IDs, outcomes and gaps here.
- [ ] 7.4 After successful comparison, confirm permanent stories are indexed, remove any implementation-only temporary copies and recheck catalog separation. Preserve the external prototype collection, its shared source and all captures. Verify the approved digest and record retention here.
