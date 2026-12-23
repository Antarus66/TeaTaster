# Tasks

Paths below are relative to `frontend/` unless stated otherwise.

## 1. Shared paper and provider controls

Start here. Own the reusable overlay and provider composition, their stories and their component docs. Coordinate shared docs and locale edits with `refine-tasting-view-tabs`.

- [x] 1.1 Extend the shared Dialog with a reusable paper surface and optional decorative slot. Document its API in `design-system/Components.md`. Add a typed story covering the titled content, plum landscape, close action, Escape, focus trap and focus return at desktop and phone sizes in both locales.
- [x] 1.2 Add the ordered shared provider icon controls with Google, Facebook and GitHub marks. Add typed examples that verify accessible names, localized hover and keyboard-focus tooltips, 44 px targets, focus and touch activation. Use shared tokens and theme. If tokens change, regenerate CSS with `npm run tokens` and update the Foundations story.

## 2. Session chooser and provider handoff

Requires 1. Own the session auth adapter, chooser integration, localization and authentication journeys.

- [x] 2.1 Reuse one provider initiation path for both entry points. Verify that activation submits the selected provider through the existing POST with its required session proof and return destination. Cover unavailable session, offline guidance and callback retry using deterministic session fixtures.
- [x] 2.2 Mount the Washi chooser for the existing header and other chooser entry points. Verify in typed stories that the approved content and decoration fit in English and Ukrainian, the close control works, and focus returns to the header after keyboard dismissal.
- [x] 2.3 Run the mock-provider auth journeys for Google, Facebook and GitHub through the header, including return, cancellation and logout. Confirm cancellation and session recovery leave the guest draft available.

## 3. Guest tasting Details footer

Requires 1 and the provider initiation contract from 2. Own the live guest Details branch, its panel layout, live guest stories and affected browser assertions. Coordinate overlapping LiveTasting and Selections story edits with `refine-tasting-view-tabs`.

- [x] 3.1 Replace the guest Details prompt with the separate device note and provider footer. Verify a bottom row in the wide panel and only expanded Details on narrow screens. Confirm the footer is reachable with crowded content, the art yields to the content and the wheel and existing member Save layout still fit.
- [x] 3.2 Update permanent live guest stories with English and Ukrainian desktop and phone fixtures. Exercise direct choices without a chooser, short viewport and Details disclosure, keyboard and touch, and offline or session-error recovery. Keep the existing member and pending story coverage.
- [x] 3.3 Update tests that target the old guest Save prompt. In the disposable mock-OAuth browser setup, verify direct footer sign-in for each provider, preserved draft identity and picks, cancellation, ownership conflict, and no tasting record until the member saves. Run the existing draft, save, language and phone regression journeys. Update the authentication step in the root `openspec/architecture.md` and the guest workflow guide wherever it names the old action.

## 4. Combined review and prototype retirement

Requires 2 and 3. One integrator owns comparisons and any reviewed visual reference updates.

- [x] 4.1 Run `npm run storybook` and inspect the permanent stories against the [approved reference](design.md#approved-reference) at 1440 × 900 and 390 × 844 in English and Ukrainian. Check 320 × 568, keyboard focus, touch, scroll, draft visibility and header behavior. Follow the [verification guide](../../../../frontend/verification/README.md) for affected boards and review any intended differences before updating references. Run `npm run verify:design`, `npm run build` and the affected browser journeys. Record story IDs, results and any gaps.
- [x] 4.2 Once the permanent stories pass, remove the two temporary prototype files listed in the design. Rebuild the catalog, confirm the production story IDs remain and the prototype ID is absent, and rerun the affected catalog tests. Preserve the approved screenshots in the change.

## Verification record

- Compared the production dialog and live Details footer against approved revision `ee9defc7f4fb` at 1440 × 900 and 390 × 844 in English and Ukrainian. The dialog matches the approved crop dimensions. The production footer sits inside the phone's slim green Details rules and the current tasting header includes the existing profile tabs.
- Verified 320 × 568 phone and 640 × 360 landscape layouts in both locales. The landscape Details pane scrolls independently when needed. Checked provider targets and order, touch, keyboard focus, Escape and dialog axe results.
- `npm run build` and the pre-cleanup `npm run verify:design` passed. The existing guest home reference was already modified in the worktree and passed as supplied. No visual references were updated.
- The 40 affected Chromium browser journeys and the separate publication journey passed against disposable mock OAuth. Verified provider POSTs from both entry points, cancellation, retry, draft ID and selections, collision handling and explicit Save.
- Permanent Storybook IDs include `organisms-paper-dialog--plum`, `organisms-paper-dialog--ukrainian-phone`, `molecules-provider-actions--sign-in`, `molecules-provider-actions--ukrainian-phone`, `pages-live-tasting--guest-details`, `pages-live-tasting--guest-details-ukrainian`, `pages-live-tasting--guest-sign-in`, `pages-live-tasting--guest-sign-in-ukrainian` and `pages-live-tasting--guest-sign-in-session-failure`.
- Removed only `frontend/stories/TastingSignInPrototype.stories.tsx` and `frontend/stories/TastingSignInPrototype.module.css` from the source checkout after checking their recorded revision and references. The approved captures and shared art remain available.
- After cleanup the rebuilt catalog retained all permanent sign-in stories and excluded `pages-prototypes-tasting-sign-in--a`. Reopened the paper, provider actions and live Details and sign-in stories. Final `npm run verify:design` passed with 134 unit tests, 260 catalog tests and all 19 visual boards.
- Verified the borderless provider icon refinement in the Washi chooser and the tasting Details footer at 1440 × 900 and 390 × 844 in English and Ukrainian. Checked transparent surfaces, 44 px targets, focus rings and tooltip labels. The full design suite and 13 affected browser journeys passed. Existing repository visual references were used as supplied.
