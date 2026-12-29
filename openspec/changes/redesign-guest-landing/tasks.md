# Tasks

## 1. Shared preview and controls

This group can start independently on the current design system. It owns the shared preview, control variants, component documentation and tests. Coordinate shared renderer and export edits with the changes listed in [Impact](proposal.md#impact).

- [ ] 1.1 Check the [approved reference](design.md#approved-reference) against the shared component API, tokens and gallery. Record the chosen reuse boundaries and typed inputs for design, sample selection, progress and angle in the component documentation.
- [ ] 1.2 Reuse or extend the smallest shared controls for stage, sample and cue states. Add typed examples with the real theme and check keyboard focus, current step, pressed and unpressed states and localized wrapping. If tokens change, run `npm run tokens` and verify generated CSS and Foundations.
- [ ] 1.3 Share the fixed six-infusion sample with the controlled preview. Test removing and restoring each ID and all three together across every drawing, including preservation of unrelated picks, layers and the original gallery fixture.
- [ ] 1.4 Implement the shared projection using the existing face, scene, camera and cloud relief. Verify wheel, profile, tower, half-turn and full-turn examples for all three designs, including alignment, idle detail, failure feedback and unchanged Choose a wheel behavior.
- [ ] 1.5 From `frontend/`, run the affected component tests, typecheck and `npm run storybook`. Review the shared examples at phone and desktop sizes and record the passing interface checks before the shell consumes them.

## 2. Guest home and draft boundary

This group depends on group 1. It owns the shell guest branch, localized copy, page stories and colocated tests. Serialize edits to Home and history stories with member history work.

- [ ] 2.1 Compose the guest page using the existing header, actions and footer. Add the English, Ukrainian and Czech resources and update the typed `pages-history--guest` story. Verify the three equal drawings, captions, initial selections, title and visible cue at 1440 × 900 and the two-over-one layout at 390 × 844.
- [ ] 2.2 Drive one sticky sequence from native scroll as specified in [Decisions](design.md#decisions). Test 0, 82.5, 165, 222.5 and 280 svh, endpoint rounding, pause, reversal, direct navigation, reduced motion changes, resize and cleanup. Confirm that the last cue returns to the wheels and the footer stays reachable.
- [ ] 2.3 Bind sample buttons and accessible step states. Check by keyboard and touch that changes reach all three scenes, persist through language and stage changes, reset on fresh load and leave storage and the tasting clock untouched.
- [ ] 2.4 Replace home leaf activation with real Start, Resume and sign-in actions. Test readiness, provider cancellation, empty Start on the latest validated default, replacement confirmation, recovery, storage failure and unchanged Resume. Check session loading, failed identity and signed-in history.
- [ ] 2.5 Add permanent production page examples for direct stages, the rotated pose, partial and empty toggle selection, returning guests, disabled Start, failure and reduced motion. Verify localized desktop and phone examples against all eight captures and the selected A revision 2 interaction. Document any justified differences.

## 3. Catalog and gateway coverage

After group 2 the catalog and journey checks can proceed independently. One owner edits catalog data and its checks. The other edits browser tests and verification evidence. Coordinate shared files with their existing owners.

- [ ] 3.1 Link the permanent Pages story from Ripple pools, Citrus and Cloudy Mountains under Wheel, 2D and 3D in the Reading pane. Preserve locale and stage arguments. Keep existing wheel-specific studies discoverable on appropriate surfaces. Verify all nine destinations and search on desktop and phone.
- [ ] 3.2 Update catalog expectations and affected story assertions. Run `npm run build-storybook` then `npm run test:storybook -- wheels/` from `frontend/`. Verify alphabetical rows and working direct links, including unrelated editions, and record the catalog URL, modes and results.
- [ ] 3.3 Update affected account, responsive, draft and edition journeys, including the Shino test in `browser/tasting/editions/flowing.spec.js`. Preserve scenario coverage and continuity records. Run focused `npm run browser` checks through the disposable gateway for sample isolation, Start followed by a first live pick, Resume, sign-in, failed initialization and changed defaults. Confirm no premium access or private requests from the demonstration.
- [ ] 3.4 Review board 5 and related visuals per `frontend/verification/README.md`. Record intentional differences and check 320 × 568, 390 × 844, 768 × 1024, both sides of 820 px and 1440 × 900 across all three locales. Check zoom, touch, focus, short viewports, motion preferences and slow scrolling. Preserve unrelated baselines.

## 4. Integration and handoff

This group follows both parts of group 3. Run combined checks on the integrated branch before retiring the temporary reference in its source checkout.

- [ ] 4.1 Record the frontend owner, boundaries, readability, predictability, cohesion, coupling and TypeScript review per `frontend/ARCHITECTURE.md`. Verify seven-file limits and shared imports with `npm run verify:architecture`. Document checks and gaps.
- [ ] 4.2 Inspect the affected stories with `npm run storybook`. Run `npm run verify:design`, `npm run verify:frontend` and `npm run verify:journeys` against the disposable environment. Record results for the guest route, real tastings, member history, chooser and reviews. Run `openspec validate redesign-guest-landing --strict` and resolve regressions before handoff.
- [ ] 4.3 As the final Apply task, confirm verified permanent replacements are available to the checkout being cleaned. Remove only the temporary GuestLandingPrototype files and their exclusive links and checks listed in [Approved reference](design.md#approved-reference). Preserve other local studies and edits. Rebuild Storybook, rerun the wheel catalog checks, verify the nine replacement links on desktop and phone, and record the final paths, story IDs, results and any gaps.
