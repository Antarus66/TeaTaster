# Tasks

## 1. Shared typography

No external prerequisite. Reference checks and asset preparation are independent. Complete both before changing shared tokens.

- [x] 1.1 Verify the selected A story and four linked reference images against the live fixture. Record the current checkout and isolate unrelated workspace edits.
- [x] 1.2 Prepare local licensed Latin and Cyrillic Source Sans 3 variable files and Lora 400 in the shared font directory. Document provenance and verify Ukrainian coverage, weight ranges and unchanged heading assets.
- [x] 1.3 Define category and choice roles, fallback stacks, tracking and weights in shared tokens. Run `npm run tokens`, include generated CSS, update Foundations and Components.md, and verify token tests and offline loading for both languages.

## 2. Wheel rendering and permanent stories

After 1.3, the renderer owns SVG fitting and interaction styles. Coordinate shared story edits with the scroll and assignment changes.

- [x] 2.1 Update AromaCircle and its styles using shared roles and existing ArcLabel. Match A's outer length cap and spacing, 400 categories and 450/585/720 choices without text strokes. Test fit across all rings, focus, selection priority and clearing. Remove obsolete Fira assets and rules after checking consumers.
- [x] 2.2 Update permanent Wheel Typography and related catalog assertions. Verify actual rendered glyphs, blocked-font fallback, keyboard, touch and read-only states across guest, empty, live, single-infusion and public views. Update the verification guide and print collision checks for both languages and every weight.

## 3. Integration and cleanup

After group 2, review combined visual references serially against the latest integrated screens.

- [x] 3.1 Run `npm run storybook` from frontend. Compare production with A and its four retained captures at 1440 × 900 and 390 × 844 in English and Ukrainian. Review individual board differences under the verification guide. Check all 142 choices and preserve unrelated panel changes.
- [x] 3.2 Run `npm run verify:design`, `npm run build` and relevant browser journeys covering print, phone, language, infusion tracking, saved review and public sharing. Resolve regressions before cleanup.
- [x] 3.3 After successful comparison and verification, check references and local ownership, then remove only the temporary story and exclusive fixtures listed in design.md. Rebuild the catalog, confirm the temporary ID is absent, reopen permanent stories, rerun `npm run verify:design` and record results.

## Verification record

- Isolated checkout `/Users/Andrii/Code/Pet/tt-letter-a1/integration` from main d47ccf4. The live option A story matched all four retained captures pixel for pixel in Chromium before implementation.
- Verified licensed variable font files against the reference and checked Ukrainian glyph coverage. Registered the 400 face under Lora Wheel after the first comparison showed it was changing the phone Details heading. The original Lora 500 heading files remain unchanged.
- Production `pages-live-tasting--wheel-typography` and live A matched each retained screenshot with zero differing pixels at 1440 × 900 and 390 × 844 in English and Ukrainian. Checked all 142 choices, selected weight 720 without a stroke, hover 585, normal 450, keyboard operation and read-only review. Repeated the collision check with local fonts blocked at all four sizes and locales. No overlaps.
- Reviewed boards 1, 4, 5, 8, 9, 10, 12, 13, 16 and 18 for wheel lettering and the Foundations specimen. Verified the phone Details regions still match the original baseline. The other nine boards were unchanged.
- Before cleanup, the production build, lint, types, 60 unit tests, 141 catalog checks, 19 boards, 25 Django tests, migration check and 69 mock OAuth journeys passed. Verified no remaining consumers, then removed only `frontend/stories/WheelLetteringPrototype.stories.tsx` and `frontend/stories/WheelLetteringPrototype/` in integration. Permanent assets, licenses and reference screenshots remain.
- Final live and static indexes omit `pages-prototypes-wheel-lettering--a`. Reopened `pages-live-tasting--wheel-typography`, `pages-history--guest`, `pages-selections--empty`, `pages-review--one-infusion` and `pages-review--public` in both locales at both sizes. All four live captures still matched A exactly. Final `npm run verify:design` passed lint, types, 60 unit tests, 140 catalog checks and 19 visual boards. Two earlier comparisons alternated between seven one-level channel differences in chip edges on board 16. Kept the reviewed baseline matching the original chips and unchanged comparison rules.
- In the source checkout, verified the temporary story and seven exclusive files against ac82eb2 and moved them to `/Users/Andrii/Code/Pet/tt-letter-a1/source-preview`. Both source catalogs dropped the temporary ID. The original untracked proposal remains in place. No production changes were made to main.
