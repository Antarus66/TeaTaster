# Tasks

## 1. Shared paper treatment

This group can start independently in the design system and Paper stories.

- [x] 1.1 Add the decorative treatment in `frontend/design-system/paper/` per [design](design.md). Confirm the two layers reuse the existing tile, keep the page unchanged and add no pointer target.
- [x] 1.2 Document the shared styling contract and retain the page-strength preference in the paper README. Demonstrate it in typed Paper stories and check the sample with the asset loaded and blocked in Storybook.

## 2. Integrate the tasting wheel

Wait for group 1. Own the wheel mask and grain tests. Coordinate edits to shared stories and the renderer with the intensity and profile changes listed in the [proposal](proposal.md).

- [x] 2.1 Apply the shared treatment once to the fitted AromaCircle annulus. Prevent duplicate grain in the temporary comparison. Test that the center and margins remain untouched and the SVG fill and opacity match the live and historical fixtures.
- [x] 2.2 Cover the [wheel scenarios](specs/tasting-wheel/spec.md) in permanent typed LiveTasting and Review stories. Check empty, selected, focused, hovered, infusion-filtered, public and missing-wheel states. Verify a blocked tile leaves the wheel readable and usable.
- [x] 2.3 Extend browser coverage for the grain layer. Verify pointer, tap and keyboard selection, unchanged highlight behavior and read-only review filtering with the texture present.

## 3. Combined checks and cleanup

After group 2, coordinate any shared visual references before updating them.

- [x] 3.1 From frontend run `npm run storybook`. Compare permanent stories with all four [revision 1 captures](design.md) at the recorded sizes and locales. Record visual differences, including text contrast and mask edges.
- [x] 3.2 Run `npm run verify:design` and `npm run browser -- browser/print.spec.js browser/app.spec.js browser/review.spec.js browser/share.spec.js`. Review differences under the verification guide, preserve unrelated baselines and record results.
- [x] 3.3 After the production replacement passes, remove only `frontend/stories/WheelPaperPrototype.stories.tsx` and update its design-system reference to the permanent coverage. Recheck the catalog index, permanent stories and design verification. Record the results and confirm the temporary entry is absent.

## Verification record

- Checkout `/Users/Andrii/Code/Pet/tea-taster`, main at base `acc7a8739599af1f1b466329276e1d86b295d82f` with concurrent local work.
- Production and revision 1 prototype wheel crops matched all four approved PNGs byte for byte in Chromium at 1440 × 900 and 390 × 844 in English and Ukrainian. No differences in labels, contrast, mask edges or highlights. Checked pointer, keyboard and simulated touch. Blocking the tile left the sample flat and the wheel selectable.
- Reviewed candidate boards 1, 4, 5, 8, 10, 12, 13, 16 and 18. Differences stayed in the intended annulus except seven chip edge pixels on board 16, visually indistinguishable and reproduced across repeated captures. Other references unchanged.
- Before cleanup, `npm run verify:design` passed 76 unit tests, 175 catalog checks and 19 boards. All 22 print, app, review and share browser journeys passed against the isolated mock OAuth gateway on port 8341.
- Removed only `frontend/stories/WheelPaperPrototype.stories.tsx` after comparison. No exclusive fixtures. Retained all four reference crops and the lighter design preference.
- After cleanup the refreshed index excluded `pages-prototypes-wheel-paper--c`. Reopened `foundations-paper--deep-grain`, `pages-live-tasting--deep-grain`, `pages-review--public`, `pages-review--one-infusion`, `pages-review--missing-wheel` and `pages-selections--empty`. All four live crops still matched. Production build and final `npm run verify:design` passed with 76 unit tests, 174 catalog checks and 19 visual boards.
