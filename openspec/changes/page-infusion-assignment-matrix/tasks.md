# Tasks

## 1. Shared controls and stories

- [ ] 1.1 Compose a shared cell around the standard square Checkbox and add a compact Trash2 glyph option to IconButton. In typed stories, verify separate 44 × 44 px targets, an 18 px checkbox, pointer over input and label, hover tint, a muted 16 px bin, localized tooltip, disabled behavior and keyboard focus.
- [ ] 1.2 Compose the four range buttons with shared theme tokens. Verify in typed Storybook examples that only the active range is pressed, multiple occupied ranges can show dots and both states have accessible names or descriptions. Document the controls in `frontend/design-system/Components.md`. If tokens change, regenerate CSS with `npm run tokens` and check Foundations.

## 2. Assignment dialog

- [ ] 2.1 Update both entry paths in `frontend/components/Tracking.tsx` to page one staged map in groups of five. Add tests for default 1–5, switching to 16–20 and back, selection in multiple rows and columns, occupancy, hidden restored assignments and preserving the active infusion.
- [ ] 2.2 Wire validation, removal across all ranges, empty state and focus recovery. Test that unchecking the final assignment blocks Confirm until corrected or removed, dismissal discards edits, and guarded confirmation updates the draft and groups together without losing unrelated entries.
- [ ] 2.3 Integrate the responsive table, sticky headers, wheel swatches and footer. Replace unused global matrix styling and localize the dialog including Ukrainian «настій». Add permanent typed live tasting stories using the production dialog and deterministic data. Check both locales, sorting, long labels, initial assignment, editing, errors, empty and crowded rows against [the reference](design.md#approved-reference).
- [ ] 2.4 Update `frontend/browser/{tracking,phone,responsive,language}.spec.js` as applicable. Select the last range before targeting 19 or 20 and return to the first to check earlier picks. Run the affected journeys and verify keyboard, touch, translated edits, cancellation, full-row removal, reload and re-enabling tracking.

## 3. Verification and cleanup

- [ ] 3.1 From `frontend/`, run `npm run storybook` and compare the permanent stories with approved A and the two linked captures at 1440 × 900 and 390 × 844. Also inspect 320 × 568 and short landscape in both languages. Verify focus, non-overlapping targets and reachable actions without document scrolling. Run `npm run verify:design` and the relevant browser journeys, review differences per `verification/README.md` and record results and gaps.
- [ ] 3.2 After the production replacement passes comparison and verification, check references and local edits, then remove only `frontend/stories/AssignInfusionsPrototype.stories.tsx`. Preserve shared fixtures and the change screenshots. Rebuild and recheck the catalog with `npm run verify:design`, verify the temporary ID is gone and permanent stories still work, and record the cleanup and results.
