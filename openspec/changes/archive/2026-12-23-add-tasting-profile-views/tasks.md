# Tasks

## Parallel work

Use the [merged baseline](design.md#merged-application-baseline). Intensity storage, entry, chips, paper and selected segments already exist. All groups belong to this one change. The change-level scheduler will not distribute them automatically.

The table lists direct dependencies. Start a group as soon as its listed inputs pass. Groups without an edge between them can proceed independently once their inputs are ready. Paths below are relative to `frontend/`.

| Group | Start after | Deliverable |
| --- | --- | --- |
| 1 | None | Typed profile interfaces and reference data |
| 2 | None | Shared controls and bilingual presentation |
| 3 | 1 | Measured points, curves and wash |
| 4 | 1 | View state and interaction rules |
| 5 | 1 | Live data adapter |
| 6 | 1 | Review data adapter |
| 7 | 2, 3 | Projection scene |
| 8 | 1, 2 | Tracing panel |
| 9 | 1, 2, 4 | Header and workspace shell |
| 10 | 5, 7, 8, 9 | Current tasting integration |
| 11 | 6, 7, 8, 9 | Owner and public review integration |
| 12 | 10, 11 | Combined verification and research preservation |

Use controlled fixtures at each boundary. In particular, groups 7, 8 and 9 can develop against the group 1 interfaces without waiting for one another. Each owner maintains distinct test files in `tests/` and documentation for their own modules. Only the integration owner edits the shared catalog guide, visual references and this checklist. Use separate ports, outputs and disposable test data for simultaneous browser runs. Serialize any runs that share resources.

## 1. Contracts and fixtures

Start immediately. Own `models/profile/contracts.ts`, the shared deterministic fixtures in `stories/profileFixtures.ts` and their contract tests. Coordinate any later interface changes here.

- [x] 1.1 Publish the [read-only interfaces](design.md#separate-recorded-values-from-plotting-defaults) for group identity, optional recorded intensity, projected points, scene, panel, controller events and route callbacks. Import the existing Intensity type. Type-check a session, numbered group, unset occurrence and read-only route with no mutation callback.
- [x] 1.2 Supply fixtures for the pinned reference wheel, Spring Mist, mixed and missing scores, inner-only, empty, untracked, sparse, twenty-group and unavailable cases. Document expected points and prove the fixtures agree with the merged AromaIntensity and SessionStrength examples using contract tests.

## 2. Shared controls and language

Start immediately. Own new `design-system/` controls, public exports, tokens, component documentation, `i18n/` changes and dedicated control stories. Use controlled values and callbacks so these components can be checked without the profile model.

- [x] 2.1 Implement both tab placements with shared actions and theme. Verify tab/panel associations, roving focus, arrows, Home, End, touch and non-submit behavior in tests and typed stories.
- [x] 2.2 Compose trace selection, numeric selection, playback and camera actions. Exercise pressed, disabled, hover, keyboard focus and long translated states. Verify only the intended action fires.
- [x] 2.3 Supply English and Ukrainian labels and accessible descriptions for the views, controls, empty and recovery states. Reuse shared infusion resources and recorded intensity phrases. Verify a missing value is described as unset with display level 4, while an explicit 4 uses the recorded phrase.
- [x] 2.4 Update Components.md and typed control examples. Run component, type and catalog checks including axe. If tokens change, run `npm run tokens`, include generated CSS, update Foundations and verify the token check.

## 3. Geometry

Requires group 1. Own `models/profile/geometry/` and geometry tests. Work from normalized observations without route, drawing or controller dependencies.

- [x] 3.1 Map outer leaf IDs to the complete pinned layout. Test another leaf count and order, retired IDs, duplicate translations, the three rings and absence of points for unpicked or inner leaves.
- [x] 3.2 Compute radius from the recorded value or 4 for unset picks. Test all five fractions from 20% through 100%, explicit 4 versus unset, clearing, legacy maps and a repeated 5 → unset → 1. Verify filtering never rescales the profile or mutates a group.
- [x] 3.3 Derive height from actual infusion numbers. Assert spacing for 1, 3 and 20, a single unnumbered set, inner-only observations and agreement with the orthographic plan.
- [x] 3.4 Implement and document the [Shallow folds construction](design.md#preserve-one-valley-per-gap). Sample each level pair, the seam, one and two points, antipodes, the 135° third-infusion gap and sixth-infusion wide return. Check peaks, single valleys, smooth joins, centre clearance and repeatability.
- [x] 3.5 Produce clipped faces and adjacent-plane washes. Verify repeated notes connect, single appearances fade, gaps and empty layers break the wash and decorative samples never become observations.

## 4. Interaction state

Requires group 1. Own `models/profile/interaction/` and controller tests. Simulate time and actions without a canvas, real draft or live controls.

- [x] 4.1 Implement All, single number, aroma and exact-cell selection. Test toggling, manual return selection, preserved panel state, same-ID traces across groups, language changes and view switching without any draft writes.
- [x] 4.2 Implement Play, Pause, interruption and reset on identity change. Test the 1.75 s sequence over actual group numbers, stopping on manual input, clearing on return and cancellation on revocation. Verify playback never changes the editing number.

## 5. Live observations

Requires group 1. Own `models/profile/live.ts` and live adapter tests. Read existing group and draft APIs without editing their source or the live page.

- [x] 5.1 Normalize committed `groups` output, same-key measurements and the empty current selection. Compare recorded groups with `submission` in tests. Verify hidden numbered strengths stay hidden with tracking off, group 0 never becomes a label and temporary rows stay outside playback.
- [x] 5.2 Test the adapter against ordinary picks, explicit 4, clear, removal from one group, assignment changes, restored schema 1–3 drafts and locked pending submissions. Assert the adapter leaves pick maps, strength maps and frozen requests unchanged.

## 6. Review observations

Requires group 1. Own `models/profile/review.ts` and review adapter tests. Work against projected saved groups independently of the live adapter and review page.

- [x] 6.1 Normalize all `projectReview` groups, original IDs, sparse intensity maps and readings. Verify the same fixture expectations as group 5 for owner and public records, including the exclusion of hidden values, different Lemon strengths, a plain Light honey and a session without a number.
- [x] 6.2 Test historical rename and retirement, tied translated labels, old records without maps, sparse groups and missing trees. Check filters leave the original group data intact and no live catalog or draft lookup is made.

## 7. Projection scene

Requires groups 2 and 3. Own `components/profile/scene/`, projection-specific wheel presentation, scene tests and `stories/ProfileScene.stories.tsx`. Coordinate any unavoidable changes in `components/degustation/aroma-circle/` here. Drive the scene with fixture state.

- [x] 7.1 Compose the pinned SVG and orthographic drawing with the [merged disk behavior](design.md#carry-the-current-wheel-into-the-projection). Test 120 sectors and an alternate version, 965/980/995 radii, continuous selected tips at levels 1 and 5, fitted labels, dimming, masked grain, texture failure and permanent colour and wash.
- [x] 7.2 Add names, levels, hit testing, camera and hint controls. Test both 3D toggles on by default, names alone, independent switches, 22/20/24 CSS pixel hit radii, coincident points, orbit, focus, reset and drag cancellation on phone and desktop.
- [x] 7.3 Exercise wheel → plan → tower transitions with typed production stories and rendering tests. Verify direct and reversed movement, reduced motion, final coordinates, resizing, failure recovery and disposal of listeners, pointer capture and animation work.

## 8. Tracing panel

Requires groups 1 and 2. Own `components/profile/panel/`, panel tests and `stories/ProfilePanel.stories.tsx`. Use sample state and event assertions without importing the scene or controller implementation.

- [x] 8.1 Build the Table and Infusions scroll, trace selector, summary, populated cells and playback actions. Test localized order, occurrence identity, unset versus explicit hints, keyboard and touch actions and absence of edit controls.
- [x] 8.2 Cover narrow, empty, untracked, inner-only, sparse and twenty-group fixtures in permanent stories. Verify sticky labels, synchronized selection, no invented rows or number zero, measurement formatting and access to the last row and column.

## 9. Workspace shell

Requires groups 1, 2 and 4. Own `components/profile/workspace/`, `components/Layout.tsx`, `components/header/Header.tsx`, common workspace styles and shell stories and tests. Accept scene, panel and Full wheel content through typed slots. The public page remains with group 11.

- [x] 9.1 Connect the controller and shared tabs to private and language-only header slots. Verify placement with fixture children, the bold wordmark, unchanged non-tasting routes, account controls, focus management and native browser zoom.
- [x] 9.2 Compose responsive panels and scene space. Verify 840 px and 358 px fitted wheels at reference sizes, Details retention, a single interactive pane, inert hidden controls and scroll-to-selection after the right panel settles. Publish a typed shell example usable by both routes.

## 10. Current tasting integration

Requires groups 5, 7, 8 and 9. Own `pages/new-degustation.tsx`, live integration, LiveTasting and Selections stories and live-specific browser cases. This group can run beside group 11.

- [x] 10.1 Mount the shared views in LiveWorkspace. Keep the existing editable tray, hint, slider, assignment dialog, Details and save paths. Test ordinary toggles, held gestures, keyboard entry, clear, extended-tip removal and preservation of unsaved form values.
- [x] 10.2 Cancel tentative editor state on departure. Verify a held or open slider cannot commit after switching views, the portal closes and returning never resurrects it. Check manual number selection updates the same eligible draft once, playback leaves it unchanged and infusion 6 stays visible after wrapping.
- [x] 10.3 Add permanent page stories and focused browser checks for guest, member, empty, pending, rejected save, offline tab switching, phone shortcuts, keyboard and touch in both locales. Compare against the merged intensity and wheel examples.

## 11. Saved and public integration

Requires groups 6, 7, 8 and 9. Own `components/Result.tsx`, `components/ReviewWheel.tsx`, `pages/share/[token].tsx`, review and share stories and their browser tests. Keep owner and public work together because both use Result.

- [x] 11.1 Compose the same views in Result. Test read-only badges, All, group 20, available readings, historical catalog changes, missing wheel recovery, archived tea restrictions and metadata correction. Verify no intensity editor, draft writes or observation changes.
- [x] 11.2 Connect public tabs using only the public data. Exercise anonymous and signed-in visitors with private requests and local drafts monitored. Verify revocation during playback clears the scene, labels, hints, table and timers and restoration follows revalidation.
- [x] 11.3 Add permanent review stories and focused browser journeys for all three views, narrow and wide layouts, both locales, overlapping points and disabled, loading and retry states. Verify filters and restored rows with the real controls.

## 12. Combined verification and research preservation

Requires groups 10 and 11. The integration owner manages combined checks, cross-route browser coverage, `stories/README.md`, visual references, the verification record and preservation of the entire study.

- [x] 12.1 Document permanent stories and run the same tea before save, after save, after reopening and through its shared link. Check group maps and geometry for all levels, unset, explicit 4, clear, gaps and tracking off. Verify live and saved parity without serializing the display default.
- [x] 12.2 From `frontend/` run `npm run storybook`. Compare the six permanent states and edge cases to the winner and 12 captures at 1440 × 900 and 390 × 844 in English and Ukrainian. Include 320 × 568, tablet orientations, 740 × 360, reduced motion, native zoom and keyboard/touch checks. Record story IDs, expected differences from the merged baseline and gaps.
- [x] 12.3 Run `npm run verify:design`, `npm run build` and the affected browser journeys against the disposable Compose app per the [verification guide](../../../../frontend/verification/README.md). Cover profiles, intensity, paper, print, tracking, phone, responsive, language, drafts, save, review, history, sharing and publication. Preserve and inspect differences, review intentional board changes individually and rerun.
- [x] 12.4 Preserve the complete tea profile research per the [owner’s decision](design.md#approved-reference). Keep every original and collect all variants, intermediate versions, animations and Storybook sources in the dedicated [prototype folder](../../../../design-handoff/prototypes/tea-profiles/README.md). Verify the source digest, offline previews, external stories and separation from the permanent catalog. Rerun `npm run verify:design` and record the results. Retain these studies through archival.

## Verification record

Verification ran in the parallel integration checkout `tea-profiles-1223-b2e/integration` on `codex/parallel-integration-profiles-1223-b2e`, based on `8c0497b9bafb2e700aaba8f85512e21dea4eee05`. Use the [permanent catalog guide](../../../../frontend/stories/README.md#tasting-profiles) to repeat the comparison.

| State | Current tasting | Owner review |
| --- | --- | --- |
| Full wheel | `pages-live-tasting--spring-wheel` | `pages-review--spring-wheel` |
| Taste profile | `pages-live-tasting--spring-profile` | `pages-review--spring-profile` |
| 3D | `pages-live-tasting--spring-tower` | `pages-review--spring-tower` |

- **Comparison.** Ran `npm run storybook` on local port 6075. Captured the approved Tea Profiles B study on port 6064. Its six desktop EN and six phone UA renders matched all 12 stored reference images pixel for pixel at the original input settings. Compared the six production states and `pages-live-tasting--empty-profile`, `pages-live-tasting--sparse-profile` and `pages-review--long-tower` to the study at 1440 × 900 and 390 × 844 in both languages. Additional checks at 320 × 568, 740 × 360, 768 × 1024 and 1024 × 768 passed. Checked viewport bounds, locale and expected point counts in all 72 production renders. The full wheel fits at 840 and 358 px. Infusion 3 has eight points, the tower has 42, and the twenty-group fixture has 100.
- **Expected differences.** Kept the merged header, real account controls, current wheel typography, Deep grain, continuous tips, actual editing form and owner actions. The study's fixed-radius peaks now sit at 80% for unset values. Score 5 has room to extend to 100%. The inspector uses type and year, localized ordering, all available measurements and independently scrolling areas. Long lists and overflow names remain reachable through the panel. The compact layout preserves native page zoom. Chromium touch emulation confirmed a pinch changed browser scale to 1.75 with scene zoom unchanged, while a one-finger drag changed the camera angle. Physical keyboard and touch hardware were not tested.
- **Cross-route parity.** `browser/profile-parity.spec.js` compared both canvases and localized occurrence descriptions before saving, on owner review, after reload and on a public link. Both tracked and untracked cases passed. Examined the submitted groups for scores 1–5, explicit 4, a cleared score, a repeated unset pick, an absent infusion 2 and hidden assignments. `tests/profile-parity.test.ts` also compared points and complete outlines across English and Ukrainian. Explicit 4 and unset coincide without writing a default.
- **Merged regression suite.** `npm run verify:design` passed lint, types, token checks, 134 unit tests, the Storybook build, 251 offline catalog checks and 19 visual boards. The Next.js production build passed. The isolated Compose stack on port 8387 passed all 87 Chromium journeys with simulated OAuth and the disposable publication account, including drafts, intensity, tracking, paper, print, saves, language, phone, shared access, restoration and publication. Django passed 31 tests and the migration check found no changes. `openspec validate --all` passed all 18 items.
- **Board review.** Inspected each changed candidate before updating the references. Boards 1, 4, 8, 10 and 18 changed only in the header. Board 16 also had single-channel rounding by one level on the right rollers, with unchanged chips and panel geometry. Boards 12 and 13 gain the wrapped tab row while retaining the fitted wheel, shortcuts and Save action. The other 11 boards matched exactly. No pixel tolerance was changed.
- **Research preserved.** The [collection](../../../../design-handoff/prototypes/tea-profiles/README.md) is in `design-handoff/prototypes/tea-profiles/` on the local `prototype/tea-profiles` branch at `79747bb`. All 204 research files and 1,014 additional local captures matched their originals by SHA-256. The eight approved source files still match `b2ebb92b16d6`. No original was removed or moved.
- **Gallery and catalogs.** Opened all 21 HTML exports offline in Chromium, covering 19 distinct versions. Checked all gallery destinations, including six animations, and layout at widths of 320, 390, 768, 1024 and 1440 px. Exercised 3D, Taste profile and Full wheel. All nine original story IDs remain available on the external Storybook. The built application catalog contains the nine permanent live and review examples checked above and zero prototype entries. A fresh `npm run verify:design` passed lint, type and token checks, 134 unit tests, the Storybook build, 251 catalog checks and 19 visual boards.

### Final integration with main

Reconciled the landscape fade from `67b7388` in `1f92900`. The Hanging scrolls story checks the full paper width and fade alongside the profile stories. Reviewed all six overlapping desktop boards. Compared with main, boards 1, 4, 8, 10 and 18 differed only in the header. Board 16 also showed one-level colour rounding on the scroll edges. The guest render matched the committed reference.

The repeat run passed lint, types, token checks, 134 unit tests, 251 Storybook checks, 19 visual boards, the production build, 31 Django tests, migration and OpenAPI checks and 87 mock OAuth journeys including publication. Rechecked 72 live and review renders, touch orbit and native pinch zoom. All 12 approved captures matched at their original settings. The 21 interactive studies opened offline. All 204 research files and 1,014 local captures still matched their sources.
