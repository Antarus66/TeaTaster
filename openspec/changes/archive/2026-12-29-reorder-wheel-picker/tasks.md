# Tasks

## 1. Shared ordering controls

Use the approved revision in [design.md](design.md). This group owns the design system and permanent component stories. It can run alongside group 2. Finish the controls before either screen is wired up.

- [x] 1.1 Define the typed section and reorder callback with reviewed and proposed ID lists. Build the numbered handle and insertion behavior in `frontend/src/design-system/` using the existing Button, Icon and theme. Verify upward and downward insertion, no-ops, keyboard bounds, two taps, Escape, pointer cancellation and cross-section rejection in focused tests and a typed story.
- [x] 1.2 Extend `WheelAvailability` with only Free wheels and Premium wheels, one continuous premium order, visible ranks, disabled dashes, persistent focus and localized save feedback. Preserve the existing default and switch actions. Test one or zero rows, hidden moves, repeated input while pending, rejection, conflict and recovery. Update `Components.md` and permanent Wheel availability stories. Compare English, Ukrainian and Czech desktop and phone layouts with the selected captures.
- [x] 1.3 Have `StyleGallery` preserve each section's order without its Shino sort. Add component tests and stories showing Citrus first, a different active wheel, interleaved premium editions and styles and sample navigation. Verify absent versus empty previews, existing access checks, no empty headings, focus return and reduced motion. Check the existing gallery and new examples in `npm run storybook`.

## 2. Catalog persistence and protected administration

This group owns `backend/tea/features/wheels/`, the `tea` migration and any admin template edits. Use the same ID and section contract as group 1. Complete 2.1 before both write and read integration.

- [x] 2.1 Add the non-editable catalog head preference and migration. Resolve each section from stable wheel IDs or sample keys, including disabled entries. Test fresh and populated installations, unchanged initial order, stale IDs, new publications, reseeding, appended choices and production exclusions. Check model discovery, the migration plan and upgrade behavior.
- [x] 2.2 Extend the existing admin POST with the reorder action and an atomic service under the head lock. Cover 204 success, 400 malformed permutations, 409 stale order, authentication, active staff superuser access, CSRF, rollback and competing writes in wheels tests. Verify another section, availability, default and publication counts remain intact.
- [x] 2.3 Use the shared ordering rule for management rows and current-wheel lists, then filter hidden offers. Document the order contract in `backend/PRIVATE_API.md`. Test both media, three-query current reads, unmodified default and seed fallback, no extra management fields, pinned and historical results. Run `python3 testing/backend/verify.py` from the repository root and record the backend design review and scenario evidence.

## 3. API verification

After group 2, reserve the generated files and `frontend/verification/api/` for this change while verifying. Coordinate regeneration with any active account or launch checks. These tasks can run alongside group 4 once both groups use the same backend.

- [x] 3.1 Add independent ordered examples under `frontend/verification/openapi/cases/` and strict live cases for both media in the disposable gateway suite. Assert exact sequences, validation and domain guards, including malformed options and duplicate previews. Restore the catalog between cases. Run `npm run api:generate` and `npm run api:check` from `frontend/` against updated development. Review types, validators and flags together and investigate any shape change beyond optional `premium_order`.
- [x] 3.2 For the wheels and shell current read, run `npm run api:test` and `NEXT_PUBLIC_API_VALIDATION=strict npm run api:verify` after generation. Verify `v2_current_wheel` through the shell services in both media, including default independence, reordered alternatives, hidden and restored rows and empty previews. Record method, template, status, media, validation and response evidence.
- [x] 3.3 For tasting, run `npm run api:test` and `NEXT_PUBLIC_API_VALIDATION=strict npm run api:verify` after generation. Exercise the tasting service aliases and runtime guards for refreshed `v2_current_wheel` menus and unchanged `v2_pinned_wheel` reads in both media. Record the cases and candidate fingerprints. One current run may supply both groups of evidence if it checks both consumers.

## 4. Integrate the admin page and tasting picker

After groups 1 and 2, use the shell admin entry, tasting integration, page stories and browser tests. Keep generated files with group 3.

- [x] 4.1 Wire `WheelAdministration/mount.tsx` to submit the protected form once per move. Verify that only 204 confirms success, focus and scroll stay usable, rejected or ambiguous responses recover safely, and redirects never count as saves. Build with `npm run admin:build` and check the served bundle on the disposable gateway.
- [x] 4.2 Cover refreshed order through `useWheelOptions` and the Tasting wheels page stories. Update `frontend/stories/README.md`. Test that merely opening or dismissing the picker preserves draft bytes, active view and selection, and that choosing an edition still works with the existing flags and grants.
- [x] 4.3 Extend `frontend/browser/tasting/availability.spec.js` or a focused neighboring journey. Drag Citrus first, reload administration, then open a separate active Cloudy Mountains draft and start a fresh Shino tasting. Verify all three positions, touch and keyboard movement, a single premium order spanning editions and styles, hide and restore, cancellation, stale edits and unchanged saved data. Restore the test installation after each case.

## 5. Combined verification and handoff

After groups 1–4, check the same integrated candidate. Do not remove the prototype until the production replacement has passed comparison.

- [x] 5.1 Run `python3 testing/backend/verify.py` from the root. From `frontend/` repeat `npm run api:check`, `npm run api:test` and `NEXT_PUBLIC_API_VALIDATION=strict npm run api:verify` for both 3.2 and 3.3. Require current per-variant evidence and no skipped, stale or failed required checks.
- [x] 5.2 Inspect permanent admin, gallery and page examples with `npm run storybook` against the approved desktop and phone evidence. Run `npm run verify:design`, `npm run verify:frontend` and affected gateway journeys for availability, Citrus and styles, including the flag-enabled run. Review any visual differences without replacing baselines to pass. Record ownership, readability, predictability, cohesion, coupling, TypeScript findings, results and gaps.
- [x] 5.3 During Apply, after production parity is verified, check references and local edits, then remove only `WheelOrderPrototype.stories.tsx` and its three exclusive files listed in the design. Keep the approved captures. Rebuild Storybook, rerun catalog and frontend checks and record that the temporary ID is gone, permanent coverage passes and unrelated stories remain.

## Apply evidence

See [verification](verification.md) for the architecture review, gateway behavior, contract variants and candidate fingerprints. The user clarified during Apply that all premium choices share one sequence. The production screens retain the selected handles, instant save and free-row geometry. The two-group layout replaces revision 1's separate preview list.

On `tea-taster` main at `427b721ec68466c3a3882138bd43ead071f999f8` with local edits, compared the live A story to production in English, Ukrainian and Czech on desktop and phone. Verified both input directions, simulated touch, taps, focus, cancellation, disabled ranks, conflicts and recovery. The pre-removal runs of `npm run verify:design` and `npm run verify:frontend` passed 661 unit tests, 625 catalog checks and 19 visual boards. All 19 affected gateway journeys and the four flag-enabled checks passed. No visual baselines changed.

After verifying references, ownership and the four source hashes, removed only `frontend/stories/WheelOrderPrototype.stories.tsx` and its exclusive `frontend/stories/WheelOrderPrototype/fixture.ts`, `order.module.css` and `useMove.ts`. Retained the original captures and added [desktop](evidence/admin-desktop.png) and [phone](evidence/admin-phone.png) captures of the production control.

After removal the live and both rebuilt indexes kept all 561 other stories. The only removed ID was `pages-prototypes-wheel-order--a`. Reopened `pages-administration-wheel-availability--desktop`, `--phone`, `--reordered`, `--saving`, `--failed-order`, `--conflict`, `--unconfirmed`, `--single` and `--empty`, plus `organisms-style-gallery--reordered`, `pages-tasting-wheels--reordered` and both `--reordered-phone` examples. Rechecked desktop and mobile order and keyboard focus in all three languages. All six gateway checks saved a premium move and retained the five ranks after reload. Touch used Chromium emulation. Both `npm run verify:design` and `npm run verify:frontend` passed again with 661 unit tests, 624 catalog checks and 19 visual boards. The production build and coverage checks passed.
