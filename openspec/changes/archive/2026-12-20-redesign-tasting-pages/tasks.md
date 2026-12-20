# Implementation tasks

## 1. Extend the read APIs

- [x] 1.1 Add a timeline-only summary with distinct bilingual choices and resolved colors in `backend/tea/tastings.py`. Extend `test_history.py` for repeated picks, equal names with distinct IDs, inherited and fallback colors, renamed and retired nodes and different versions on one page.
- [x] 1.2 Batch page pick lookups and reuse version data. Test that query count does not grow per card for a shared version, filters retain all card picks, pagination and isolation hold and detail and Trash keep their current shape.
- [x] 1.3 Add the archived-only query to `backend/tea/teas.py`. Cover active defaults, empty archive, ordering, guest denial and owner separation in `test_teas.py`.
- [x] 1.4 Document the new fields and parameter in the REST schema. Check the generated operations and run `python manage.py spectacular --validate --fail-on-warn` in the API container.

## 2. Integrate navigation

- [x] 2.1 Update Layout, Header and route-specific sizing. Remove standalone My teas and home Trash links. Verify a single header allowance on home, workspace, collection, private detail and Trash and no app header on shared results.
- [x] 2.2 Implement the localized drawer with current location and focus handling. Test desktop width, dimming, short-screen scrolling, Escape, outside dismissal and preserved page state in collection and history journeys.
- [x] 2.3 Implement the profile popover and language control. Verify the undimmed page, avatar outline and expanded state while open, focus after dismissal, optional email, long names on phones, missing avatar, failed session retry and sign-out.

## 3. Add guest home and direct start

- [x] 3.1 Extend the guarded start path to accept a leaf ID and persist one initialized draft. Test timing, first-pick identity, duplicate activation, stale wheel, failed writes, Resume, cancellation, discard and unchanged Taste again behavior in draft tests.
- [x] 3.2 Build the bilingual guest introduction, three steps, sign-in actions, conditional Resume and live preview with hints. Test desktop alignment, stacked tablet and phone layouts, pointer, keyboard and touch starts across rings, preview failure and no draft during exploration.
- [x] 3.3 Update the README guest instructions. Verify that both documented entry paths survive reload and only flavor activation carries a pick.

## 4. Reorganize the workspace

- [x] 4.1 Replace fixed viewport centering and decorative stains with the three-region layout in `new-degustation`. Measure the central cell. Revise the print suite to check reference geometry, stable wheel bounds and independent scrolling while retaining bilingual label and zoom tests.
- [x] 4.2 Implement the top-aligned infusion controls and counted groups with current text and emphasis. Test compact chip spacing, control wrapping, localized ordering and matrix scrolling through 20, cancellation and reversible tracking.
- [x] 4.3 Give live chips individually named remove controls and original backgrounds. Update chip, app, tracking and publication tests for removing an inactive occurrence while the active one remains highlighted.
- [x] 4.4 Switch to a shared control region below or beside the wheel when space is constrained. Test phone and tablet rotation, short landscape, zoom preservation, draft retention and last-chip access without document scrolling.

## 5. Move explicit save into Tasting details

- [x] 5.1 Replace the modal and reopen flag with guest sign-in and an owner-bound inline form. Update login and save journeys to verify cancel, account handoff, collision resolution and zero automatic tasting submissions.
- [x] 5.2 Implement the empty selector, existing and new tea paths, inline errors and retryable option loading. Test restored inline fields, optional year, Taste again preselection and confirmed archived tea conflicts.
- [x] 5.3 Add a clearable five-star input, notes and the current brewing grid. Extend metadata and browser tests for keyboard rating, separate session and infusion values, hidden invalid groups and exclusion of empty numbers. Verify private metadata correction still works.
- [x] 5.4 Connect the save footer, local reminder, pending lock, correction, conflict and exact retry states. Verify the desktop footer and scroll to actions with the keyboard open. Test offline, validation, account change, lost response and recovery of a pre-change pending draft. Assert a single record and matching draft cleanup.
- [x] 5.5 Update README instructions and the publication journey for inline creation and infusion switching. Verify original labels and separate measurements survive later catalog changes in the disposable test environment.

## 6. Rebuild member history

- [x] 6.1 Replace the banner with the compact heading and conditional actions. Test the reference column and card spacing, narrow reflow, first visible result, empty and failed loads, Resume and guarded Start.
- [x] 6.2 Implement the criterion editor, applied labels and conditional Clear all. Extend history tests across all seven criteria, local date boundaries, cancellation, replacement, independent removal, zero matches, overflow, language changes and page reset.
- [x] 6.3 Bind timeline choices to wrapping read-only chips. Assert membership, labels and exact colors by ID without requiring a chip sort order. Test equal labels, repeated picks, all rings, missing producer and rating, card date versus detail time, and absence of per-card requests.
- [x] 6.4 Update history usage in the README and test that corrected ratings and tea details appear after returning from detail or editing the tea, without changing historical chips.

## 7. Redesign My teas

- [x] 7.1 Build the responsive three-field collection editor and historical impact notice. Test desktop alignment, stacked rows, empty state, validation, cancellation and rotation during edits. Assert no harvest year in My teas or its writes, and verify an existing year survives a producer edit and reload.
- [x] 7.2 Add the archive explanation and disclosure with localized loading, error and empty states. Test archive success and failure, refresh of an expanded list, preservation of active edits and absence of archived teas from new tasting choices.
- [x] 7.3 Document archive visibility in the README and verify that an archived tea remains readable in existing private and shared results with Taste again unavailable.

## 8. Verify the integrated pages

- [x] 8.1 Run the Django suite and frontend lint, typecheck, unit tests and production build. Run Playwright against the disposable mock-OAuth stack described in the README and report skipped journeys separately.
- [x] 8.2 Compare all six 1440 × 900 frames with the desktop scenarios. Record geometry, spacing, active menu states and any differences using the reference content in [design.md](design.md).
- [x] 8.3 Run the [responsive acceptance checks](design.md#responsive-acceptance-checks) in English and Ukrainian. Exercise touch, keyboard, 200% zoom, rotation and intermediate widths with long labels, full selections and pending saves. Record any simulated keyboard checks and resolve clipping, page overflow, unreachable actions or lost state.

## Verification record

Compared the six exported English frames against Chromium at 1440 × 900 using the sample teas, filters, ratings and infusion groups. The reproducible captures and layout assertions are in [responsive.spec.js](../../../../frontend/browser/responsive.spec.js).

| State | Verified result |
| --- | --- |
| Guest | 48 px header, 460 px introduction at x = 72 and 764 px wheel at (632, 92). The hint follows the focused choice. |
| Workspace | 270 × 840 panels at x = 14 and 1156, y = 54. The 840 px wheel has 16 px gaps. Live chips measure 26 px with 6 px gaps. The brewing grid has 10 px gaps and Save measures 240 × 36. |
| History | 880 px column at x = 280, title at y = 76 and first card at y = 201. Three cards fit with 10 px gaps. Chips measure 22 px with 6 px gaps. |
| Drawer | 300 px full-height drawer, current history destination and dimmed background. |
| Profile | 248 px panel at (1176, 52), expanded avatar with an outline and clear background behind the panel. |
| My teas | 880 px centered column, title at y = 76, 16 px before the list, second row editing and archive disclosure below. |

The live SVG retains the original printed artwork, active marks, keyboard focus and zoom tools. These, the dynamic hint, localized measurement wording and native control rendering account for visible differences from the static reference. Compact layouts are adaptations of the desktop frames.

Checked English and Ukrainian, widths from 320 to 1920, tablet portrait and landscape, short landscape, touch emulation, keyboard navigation and rotation. An isolated Chromium profile at actual 200% browser zoom produced a 720 × 450 CSS viewport. Verified guest, workspace, history, collection and menus. The software keyboard was simulated by reducing available height to 330 px. No physical devices or live identity providers were used.

The isolated mock OAuth stack passed 54 Playwright journeys with no skips, 24 Django tests and OpenAPI validation. Frontend lint, typecheck, 14 unit tests and the production build passed. Unit tests and build used a fresh install from the lockfile in a temporary directory because the existing local Rolldown binary was for another CPU architecture.
