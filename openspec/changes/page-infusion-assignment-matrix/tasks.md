# Tasks

## 1. Shared controls and stories

- [x] 1.1 Compose a shared cell around the standard square Checkbox and add a compact Trash2 glyph option to IconButton. In typed stories, verify separate 44 × 44 px targets, an 18 px checkbox, pointer over input and label, hover tint, a muted 16 px bin, localized tooltip, disabled behavior and keyboard focus.
- [x] 1.2 Compose the four range buttons with shared theme tokens. Verify in typed Storybook examples that only the active range is pressed, multiple occupied ranges can show dots and both states have accessible names or descriptions. Document the controls in `frontend/design-system/Components.md`. If tokens change, regenerate CSS with `npm run tokens` and check Foundations.

## 2. Assignment dialog

- [x] 2.1 Update both entry paths in `frontend/components/Tracking.tsx` to page one staged map in groups of five. Add tests for default 1–5, switching to 16–20 and back, selection in multiple rows and columns, occupancy, hidden restored assignments and preserving the active infusion.
- [x] 2.2 Wire validation, removal across all ranges, empty state and focus recovery. Test that unchecking the final assignment blocks Confirm until corrected or removed, dismissal discards edits, and guarded confirmation updates the draft and groups together without losing unrelated entries.
- [x] 2.3 Integrate the responsive table, sticky headers, wheel swatches and footer. Replace unused global matrix styling and localize the dialog including Ukrainian «настій». Add permanent typed live tasting stories using the production dialog and deterministic data. Check both locales, sorting, long labels, initial assignment, editing, errors, empty and crowded rows against [the reference](design.md#approved-reference).
- [x] 2.4 Update `frontend/browser/{tracking,phone,responsive,language}.spec.js` as applicable. Select the last range before targeting 19 or 20 and return to the first to check earlier picks. Run the affected journeys and verify keyboard, touch, translated edits, cancellation, full-row removal, reload and re-enabling tracking.

## 3. Verification and cleanup

- [x] 3.1 From `frontend/`, run `npm run storybook` and compare the permanent stories with approved A and the two linked captures at 1440 × 900 and 390 × 844. Also inspect 320 × 568 and short landscape in both languages. Verify focus, non-overlapping targets and reachable actions without document scrolling. Run `npm run verify:design` and the relevant browser journeys, review differences per `verification/README.md` and record results and gaps.
- [ ] 3.2 After the production replacement passes comparison and verification, check references and local edits, then remove only `frontend/stories/AssignInfusionsPrototype.stories.tsx`. Preserve shared fixtures and the change screenshots. Rebuild and recheck the catalog with `npm run verify:design`, verify the temporary ID is gone and permanent stories still work, and record the cleanup and results.

### Verification record

Checked the production stories with `npm run storybook` in `/Users/Andrii/Code/Pet/tt-infusion-m23/integration` on `codex/parallel-integration-m23`.

- The English Editing dialog matched the dialog area of both saved captures pixel for pixel. Compared live A with Editing in English and Ukrainian at 1440 × 900, 390 × 844, 320 × 568 and 740 × 360. The phone layout keeps the Aroma header available to screen readers. Landscape touch actions retain 44 px targets. Ukrainian uses «настій».
- Checked `pages-live-tasting-assign-infusions--editing`, `--first-enable`, `--empty` and `--crowded` plus `molecules-assignment-controls--cells-and-removal` and `--range-buttons`. Verified keyboard focus, pointer, tooltips, stable selections, dismissal, validation, non-overlapping targets and reachable actions without document scrolling. All 142 aroma names sorted by locale and fit at 436 px.
- `npm run verify:design` passed lint, type checking, 57 unit tests, 107 catalog checks and 19 board checks. The production build passed. All 69 browser journeys passed and the eight affected journeys passed again after the header and touch adjustments. All 25 Django tests, migration checks and schema validation passed. No baselines changed.

### Cleanup handoff for 3.2

The integration catalog contains the six permanent stories above and omits `pages-prototypes-assign-infusions--a`. No prototype files were removed. The reviewed source is still untracked at `/Users/Andrii/Code/Pet/tea-taster/frontend/stories/AssignInfusionsPrototype.stories.tsx` (SHA-256 `fbb38b6ef7dddbb16b8eb9a5afa29b5bf1cc38cdff6126d6e7432fb6963f5455`). Parallel Apply limits writes to the batch worktrees. After integration in the owning checkout, recheck local edits and references, finish 3.2 there and repeat catalog verification before archive. Preserve LiveFixture and both captures.
