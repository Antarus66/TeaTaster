# Tasks

## 1. Shared preview and controls

This group can start independently on the current design system. It owns the shared preview, control variants, component documentation and tests. Coordinate shared renderer and export edits with the changes listed in [Impact](proposal.md#impact).

- [x] 1.1 Check the [approved reference](design.md#approved-reference) against the shared component API, tokens and gallery. Record the chosen reuse boundaries and typed inputs for design, sample selection, progress and angle in the component documentation.
- [x] 1.2 Reuse or extend the smallest shared controls for stage, sample and cue states. Add typed examples with the real theme and check keyboard focus, current step, pressed and unpressed states and localized wrapping. If tokens change, run `npm run tokens` and verify generated CSS and Foundations.
- [x] 1.3 Share the fixed six-infusion sample with the controlled preview. Test removing and restoring each ID and all three together across every drawing, including preservation of unrelated picks, layers and the original gallery fixture.
- [x] 1.4 Implement the shared projection using the existing face, scene, camera and cloud relief. Verify wheel, profile, tower and manually rotated examples for all three designs, including alignment, idle detail, failure feedback and unchanged Choose a wheel behavior.
- [x] 1.5 From `frontend/`, run the affected component tests, typecheck and `npm run storybook`. Review the shared examples at phone and desktop sizes and record the passing interface checks before the shell consumes them.

## 2. Guest home and draft boundary

This group depends on group 1. It owns the shell guest branch, localized copy, page stories and colocated tests. Serialize edits to Home and history stories with member history work.

- [x] 2.1 Compose the guest page using the existing header, actions and footer. Add the English, Ukrainian and Czech resources and update the typed `pages-history--guest` story. Verify the three equal drawings, captions, initial selections, title and visible cue at 1440 × 900 and the two-over-one layout at 390 × 844.
- [x] 2.2 Drive one sticky sequence from native scroll as specified in [Decisions](design.md#decisions). Test 0, 82.5, and 165 svh, endpoint rounding, pause, reversal, direct navigation, reduced motion changes, resize and cleanup. Confirm that the last cue returns to the wheels and the footer stays reachable.
- [x] 2.3 Bind sample buttons and accessible step states. Check by keyboard and touch that changes reach all three scenes, persist through language and stage changes, reset on fresh load and leave storage and the tasting clock untouched.
- [x] 2.4 Replace home leaf activation with real Start, Resume and sign-in actions. Test readiness, provider cancellation, empty Start on the latest validated default, replacement confirmation, recovery, storage failure and unchanged Resume. Check session loading, failed identity and signed-in history.
- [x] 2.5 Add permanent production page examples for direct stages, direct 3D rotation, partial and empty toggle selection, returning guests, disabled Start, failure and reduced motion. Verify localized desktop and phone examples against the approved reference and follow-up interaction. Document any justified differences.

## 3. Catalog and gateway coverage

After group 2 the catalog and journey checks can proceed independently. One owner edits catalog data and its checks. The other edits browser tests and verification evidence. Coordinate shared files with their existing owners.

- [x] 3.1 Link the permanent Pages story from Ripple pools, Citrus and Cloudy Mountains under Wheel, 2D and 3D in the Reading pane. Preserve locale and stage arguments. Keep existing wheel-specific studies discoverable on appropriate surfaces. Verify all nine destinations and search on desktop and phone.
- [x] 3.2 Update catalog expectations and affected story assertions. Run `npm run build-storybook` then `npm run test:storybook -- wheels/` from `frontend/`. Verify alphabetical rows and working direct links, including unrelated editions, and record the catalog URL, modes and results.
- [x] 3.3 Update affected account, responsive, draft and edition journeys, including the Shino test in `browser/tasting/editions/flowing.spec.js`. Preserve scenario coverage and continuity records. Run focused `npm run browser` checks through the disposable gateway for sample isolation, Start followed by a first live pick, Resume, sign-in, failed initialization and changed defaults. Confirm no premium access or private requests from the demonstration.
- [x] 3.4 Review board 5 and related visuals per `frontend/verification/README.md`. Record intentional differences and check 320 × 568, 390 × 844, 768 × 1024, both sides of 820 px and 1440 × 900 across all three locales. Check zoom, touch, focus, short viewports, motion preferences and slow scrolling. Preserve unrelated baselines.

## 4. Integration and handoff

This group follows both parts of group 3. Run combined checks on the integrated branch before retiring the temporary reference in its source checkout.

- [x] 4.1 Record the frontend owner, boundaries, readability, predictability, cohesion, coupling and TypeScript review per `frontend/ARCHITECTURE.md`. Verify seven-file limits and shared imports with `npm run verify:architecture`. Document checks and gaps.
- [x] 4.2 Inspect the affected stories with `npm run storybook`. Run `npm run verify:design`, `npm run verify:frontend` and `npm run verify:journeys` against the disposable environment. Record results for the guest route, real tastings, member history, chooser and reviews. Run `openspec validate redesign-guest-landing --strict` and resolve regressions before handoff.
- [ ] 4.3 As the final Apply task, confirm verified permanent replacements are available to the checkout being cleaned. Remove only the temporary GuestLandingPrototype files and their exclusive links and checks listed in [Approved reference](design.md#approved-reference). Preserve other local studies and edits. Rebuild Storybook, rerun the wheel catalog checks, verify the nine replacement links on desktop and phone, and record the final paths, story IDs, results and any gaps.


## Verification

- The shell owns the guest route, note choices and scroll state. The design system owns the artwork and projection. See [Decisions](design.md#decisions) for the four quality decisions and TypeScript boundaries. The shared preview uses readonly input IDs and radians, with local effects for the canvas and effect cleanup. No token, backend or API changes were required.
- Compared all eight approved views with the permanent story. The artwork, stage copy and camera matched in the English desktop and Ukrainian phone captures. The same layout held at 320 × 568, 390 × 844, 768 × 1024, 820 × 900, 821 × 900 and 1440 × 900 in English, Ukrainian and Czech. Checked a 720 × 450 viewport at scale 2, native scrolling, keyboard stage actions, touch toggles and reduced motion. The short viewport can expose the footer by scrolling past the pinned section.
- The [Reading pane](http://127.0.0.1:6049/?path=/story/pages-wheel-catalog--reading-pane) links Ripple pools, Citrus and Cloudy Mountains under Wheel, 2D and 3D. All 17 wheel catalog checks passed. Opened all nine links at desktop, phone and the reduced viewport. The production IDs are `pages-history--guest`, `pages-history--guest-profile` and `pages-history--guest-evolution`.
- Reviewed the changed board 5 against the approved wheel view and updated its reference and hash. Verified the returning guest, disabled Start, artwork failure and cleared sample stories. Keyboard and touch checks used browser emulation.
- Gateway continuity verified all 176 journeys across the full run and targeted reruns. The initial run had six administrator skips and a wheel chooser hover failure while the disposable catalog was being changed. All six administrator cases passed with the local fixture. The hover case passed in isolation, as did the added scroll, reverse and reduced-motion journey.
- `npm run verify:design` passed with 792 unit tests, 825 Storybook checks and 19 visual boards. The frontend verification stages also passed independently on this implementation through `npm run verify:source`, the design suite, `npm run build` and the continuity checker. The production build includes the guest route.
- The temporary story lives in a separate checkout with local edits. Cleanup stays open until that checkout can resolve the verified permanent story IDs.

## Interactive sample follow-up with the original fixture

- The shell owns the shared selection. Each flat sample uses the existing AromaCircle leaf controls for pointer, touch and keyboard input. The three previews derive their profiles from the same six groups. The sample starts with the original aromas selected, restores their original placements and puts newly added aromas in the first infusion.
- Checked **Pages/History/Guest Sample Edited** in English, **Guest Sample Cleared** on a Ukrainian phone and **Organisms/Aroma circle/Sample wheel/Wheel** with keyboard input. All 17 wheel catalog checks passed. The [Reading pane](http://127.0.0.1:6053/?path=/story/pages-wheel-catalog--reading-pane) still links the three designs under Wheel, 2D and 3D.
- Five affected gateway journeys passed, covering in-page pointer, touch and keyboard edits, locale and viewport changes, empty draft creation, rotation and reduced motion. A separate gateway check confirmed that adding an aroma redraws all three 2D and 3D previews. Reviewed the added selection highlights on board 5 on macOS and Linux.
- `npm run verify:design` passed with 804 unit tests, 839 Storybook checks and 19 visual boards. The new guest board also matched its Linux reference in pinned Playwright Chromium. OpenSpec strict validation passed.


## Dian Hong integration

- The shell keeps one temporary selection for all three wheels. SampleWheel builds the eight edited groups from the shared Dian Hong fixture, keeping the original intensity for every retained observation. Pick handlers stay on the flat AromaCircle leaves. The existing camera owns per-wheel rotation in 3D.
- The combined Storybook examples cover keyboard activation, editing one wheel and updating all three, and using the shortcuts on a Ukrainian phone. Board 5 matched the approved Dian Hong desktop references on macOS and Linux.
