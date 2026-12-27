# Tasks

## 1. Prepare and verify the shared component

The design system owns this group. It can start locally with the selected [design](design.md#selected-design). Authentication configuration and notice content can proceed independently. Coordinate edits to the audit and notices with the owners in the [proposal](proposal.md#impact).

- [x] 1.1 Check each provider's current sign-in and logo rules. Compare the three source files with the official packs, record hashes, terms, clear space and review status in `docs/ip-audit.md` and `THIRD_PARTY_NOTICES.md`. Record any unresolved permission as a launch blocker.
- [x] 1.2 Add the reviewed images under `frontend/src/design-system/assets/`. Check local decoding, aspect ratios and colors with external traffic blocked. Verify the supplied Google gradient renders under the existing policy and compare an official PNG if needed.
- [x] 1.3 Extend the typed `ProviderActions` stories and interaction tests for the [shared provider actions](specs/atomic-components/spec.md). Keep the outer target checks. Cover the inner face and boundary, presence of the correct image, keyboard order, hover and focus tooltips, 44 px hit area, one callback per activation and localized names.
- [x] 1.4 Replace the monochrome glyphs in the shared component using the existing button, tooltip and theme. Preserve the typed provider IDs and callbacks. Update `Components.md`. Run the new checks in `Molecules/Provider actions` and confirm no requests reach provider domains.

## 2. Verify both guest entry points

Start after group 1 passes. The account feature owns the chooser and provider start. Tasting owns the Details layout. Use the same component in both. Serialize changes to `LiveTasting.stories.tsx` and the account browser tests.

- [x] 2.1 Verify and extend permanent `Pages/Live tasting` stories for Guest Sign In, Guest Details, their Ukrainian phone variants and Guest Sign In Session Failure. Exercise English, Ukrainian and Czech. Confirm notices stay first, dismissal restores focus, and retry retains the draft. Update the catalog guide for these checks.
- [x] 2.2 From `frontend/`, run `npm run storybook`. Compare the production controls with the selected desktop and phone captures at 1440 × 900 and 390 × 844. Check 320 × 568, keyboard, touch, high contrast, missing images, tooltip bounds and scroll access. Record the story URLs and reviewed differences.
- [x] 2.3 Extend the account provider journeys for both entry points. Run `browser/account/{auth,providers,notices}.spec.js` and `browser/tasting/save.spec.js` against a disposable gateway with mock OAuth. Verify order, local images, one request per selection, success, cancellation, offline handling and no implicit Save. Document the command, results and any gaps.

## 3. Check the combined revision and retire the study

Start after both surfaces pass. The implementation owner verifies the combined checkout and records any outstanding real provider review for the launch owner.

- [x] 3.1 Run `npm run verify:frontend` from `frontend/`, including architecture, `npm run verify:design`, static Storybook and production build checks. Inspect the built app and verify both sign-in surfaces load only local marks. Review differences per the verification guide. Keep reference updates limited to separately reviewed changes.
- [x] 3.2 Record the owner, boundaries, readability, predictability, cohesion, coupling, TypeScript review, gateway evidence and outstanding live checks. Validate `openspec validate correct-social-sign-in-branding --strict`. Keep release and provider approvals separate.
- [x] 3.3 After the permanent checks pass, check references and local edits, then remove only `frontend/stories/SocialSignInPrototype.stories.tsx` and its four exclusive review files named in the design. Rebuild and recheck the catalog, confirm only the temporary ID vanished, rerun frontend and affected gateway checks and record the results.

### 3.3 Cleanup record

Reviewed `main` at `071ca55` with this change and the leaf favicon in an
isolated checkout. Before removal the two preview captures matched the
approved files exactly. The production row matched in all nine viewport
and language combinations. See [visual review and test evidence](verification.md).

Confirmed the five temporary files were unchanged and had no outside
callers. Removed `frontend/stories/SocialSignInPrototype.stories.tsx` and
the exclusive `signIn.module.css`, `google.svg`, `facebook.png` and
`github.svg` under `frontend/stories/SocialSignInPrototype/`. Kept the
approved screenshots, permanent artwork and all unrelated studies.

Both live and static indexes dropped only `pages-prototypes-social-sign-in--a`
(339 entries to 338). Reopened and checked these permanent stories.

- `molecules-provider-actions--sign-in`, `molecules-provider-actions--ukrainian-phone`, `molecules-provider-actions--czech`
- `pages-live-tasting--guest-sign-in`, `pages-live-tasting--guest-sign-in-ukrainian`, `pages-live-tasting--guest-sign-in-czech`, `pages-live-tasting--guest-sign-in-session-failure`
- `pages-live-tasting--guest-details`, `pages-live-tasting--guest-details-ukrainian`, `pages-live-tasting--guest-details-czech`
- `foundations-tokens--palette`, `foundations-tokens--overview`, `foundations-favicon--light-and-dark`

All 27 gateway journeys passed again with mock OAuth. The built chooser
and Details loaded only the expected local artwork. The leaf icon matched
the checked-in bytes, and the old logo returned HTTP 404.

The final `npm run verify:frontend` passed end to end, including
`npm run verify:design`, 405 unit tests, 397 Storybook checks,
19 visual boards, production build and continuity. All 19 boards
also passed against the pinned Linux x64 references.
