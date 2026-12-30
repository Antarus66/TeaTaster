# Tasks

## 1. Shared Shino painter

No other change blocks this group. Keep edits in the Shino profile painter, its tests and the design-system documentation.

- [ ] 1.1 Apply [Mineral wash revision 1](design.md#selected-design) to Painted Petals. Verify with a focused canvas test that the nested washes use the pinned aroma hue, restore normal compositing and leave the existing brush inputs and count unchanged.
- [ ] 1.2 Cover All, one infusion, an aroma trace, untracked save and reload, missing texture and empty data. Extend the Shino coverage in `frontend/src/design-system/profile/styles/parity.test.tsx` or a colocated test. Verify repeatable flecks, aligned targets and zero invented observations.
- [ ] 1.3 Document the 2D finish and its unchanged brush and fallback in `frontend/src/design-system/Components.md`. Check the TypeScript surface and consumer signatures, canvas state and file boundaries with `npm run verify:code` from `frontend/`.

## 2. Permanent stories and consumer checks

Start after group 1. History and gallery review can run independently. Coordinate shared story and catalog edits with the changes listed in the [proposal](proposal.md#impact).

- [ ] 2.1 Update typed ProfileScene coverage using the real theme and shared Shino fixture. In `npm run storybook`, compare `organisms-profile-scene--shino-profile` and an All view with the approved captures at matched scale. Check eight points on infusion 2 and 43 across six infusions, visible crackle, soft edges and dot readability on desktop and phone in English and Ukrainian.
- [ ] 2.2 Verify the live scene, saved and authorized shared reviews, ProfilePreview history still and StyleGallery hover wherever Shino 2D is used. Check keyboard focus, touch, hints, trace clearing, zoom and reset, empty and failed texture states, transitions, Full wheel and Kiln freckles 3D. Record the stories checked and review differences against the approved study before updating any reference.
- [ ] 2.3 Confirm the Shino 2D row links to the verified permanent story alongside Mineral wash. Verify search, alphabetical order, direct links and locale preservation on desktop and phone. Preserve other versions and the existing Wheel and 3D destinations.

## 3. Combined checks and handoff

Run after group 2. Keep the temporary comparison available until parity and the combined checks pass.

- [ ] 3.1 From `frontend/`, run `npm run verify:design`, `npm run verify:frontend` and the affected gateway journeys in `browser/profile/styles.spec.js`, `browser/profile/profile-parity.spec.js` and `browser/history/album/profiles.spec.js`. Include the Shino configuration. Record results, visual review, ownership, readability, predictability, cohesion, coupling, TypeScript findings and any gaps.
- [ ] 3.2 During Apply, check references and local edits, then remove only the three temporary files listed in [Selected design](design.md#selected-design) and their exclusive destination. Update the independent catalog checks. Run `npm run build-storybook` then `npm run test:storybook -- wheels/`. Reopen the permanent link on phone and desktop, verify the temporary ID is absent, and record the replacement and results.
