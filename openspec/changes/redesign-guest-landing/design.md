# Design

## Context

See [the proposal](proposal.md). The guest branch of `frontend/src/features/shell/components/Home/Home.tsx` currently fetches the published wheel and passes a leaf ID into Start. That couples exploration to a real draft. The approved demonstration uses local gallery artwork and a shared set of example picks. The signed-in branch already has a separate timeline.

## Approved reference

**Tea views → Guest landing → A · Three in a row, revision 2** (`tea-views-guest-landing--a`). The captures show the selected story with all notes on. The last two columns bracket the additional turn.

| Viewport | Wheel | 2D profile | Initial 3D | 3D after 75° |
| --- | --- | --- | --- | --- |
| 1440 × 900, English | [Wheel](evidence/desktop-wheel.jpg) | [Profile](evidence/desktop-profile.jpg) | [Lift](evidence/desktop-tower.jpg) | [Turn](evidence/desktop-turn.jpg) |
| 390 × 844, Ukrainian | [Wheel](evidence/phone-wheel.jpg) | [Profile](evidence/phone-profile.jpg) | [Lift](evidence/phone-tower.jpg) | [Turn](evidence/phone-turn.jpg) |

The temporary source is local to `/Users/Andrii/Code/Pet/tea-taster` on `main` at `835fe30b` with uncommitted changes. This proposal branch contains the captures. The exclusive files in `frontend/stories/GuestLandingPrototype/` are `GuestLanding.stories.tsx`, `copy.ts`, `landing.module.css`, `ScrollWheel.tsx` and `useJourney.ts`. Shared registration lives in `frontend/stories/wheelCatalog/data/editions.ts`, `frontend/.storybook/wheels/originals.json` and `originals.spec.mjs`. Preserve the reference until the permanent links have passed review.

## Goals / Non-Goals

Give a first-time visitor a useful sample without starting a clock. Keep existing session resolution, navigation, sign-in, storage, published wheel validation and replacement behavior. This change introduces no wheel edition, gallery access, authentication flow, feature flag or server request for sample data. The prototype dialogs simulate outcomes only.

## Decisions

### 1. Compose one guest page in the shell

**Readability.** Keep session branching in Home and give the guest content its own shell component. A dedicated route would duplicate session and header handling. Use the existing site header once, with menu, brand, language and sign-in. Keep the legal footer after the sticky section. During session lookup or failure preserve the existing shell state. Retain the member branch and all deep links.

Use shared Button, Heading, Icon, theme and semantic spacing, typography, paper and focus tokens. Keep route layout in the shell. Center the three numbered stage buttons, title, prompt, sample toggles, drawings, actions and arrow cue in that order. The three equal squares have captions and no selected design. At widths up to 820 CSS px use two equal columns, with Cloudy Mountains centered across the second row. Size drawings by available width and height. On very short screens or zoom, allow content to scroll into view before pinning or release the pin where it would hide controls. Keep the same direct navigation.

Use localized English, Ukrainian and Czech copy. The English headings are “Name what you taste.”, “See your taste profile.” and “Follow each infusion.” Announce a stage change once, mark the current step, retain focus and use actual buttons. Show a colored dot and localized name for each note, strike through disabled notes visually and expose pressed state. Keep them operable in either state. Give figures readable captions. Expose aroma controls on each flat wheel and keep projected artwork out of the tab order.

### 2. Share a controlled sample renderer

**Cohesion.** The design system owns the illustrated sample and projection. Copying a renderer into the shell would diverge from Choose a wheel. Extract or extend the smallest reusable preview under `frontend/src/design-system/`. Accept a typed design key, readonly selected aroma IDs, normalized stage progress and a turn angle with explicit units. Use the existing View type and design registry. The shell supplies `ripple`, `citrus`, `cloudy-mountains` in order. The gallery keeps its own hover timing and access rules.

Reuse `organisms/StyleGallery/WheelPreview/spring.ts` with the same `flowingTree` and six infusion groups. Start with every aroma in the original sample selected. Reuse the AromaCircle leaf controls for the flat drawings, including those that use projection styling. Keep `jasmine`, `pear` and `light-honey` as shortcuts in every pose. Filter omitted IDs from their original groups, preserving every other point and the original order. Restore original occurrences when an aroma is reactivated and add aromas absent from the sample to the first infusion. Use the same groups for both profiles. No personal data, catalog lookup or persistence enters the sample. Localize a failed illustration in its own space and keep actions usable.

Use the existing scene geometry, labels and camera, shared projection and paint, and Cloudy Mountains volume renderer. Apply the same projected frame to the face and the canvas. Turning a flat composite would lose depth. Cache geometry across scroll frames, recompute labels on locale change and redraw at the measured size. Use preview detail during movement and settle the cloud detail after 120 ms idle without changing the camera. Verify the three designs, filtered groups, fixed poses and unchanged gallery behavior in typed design system stories and tests before composing the page.

### 3. Derive the entire scene from vertical distance

**Predictability.** A time-based spin would drift while a guest reads. Use a single measured offset from the sticky track for all three scenes. Normal scroll remains native. The reference uses a viewport-height panel plus 165 small viewport height units (svh) for the transitions and 115 svh for the turn.

| Offset | Visible result | Cue action |
| --- | --- | --- |
| 0 | Three full wheels | Scroll to see the 2D profile |
| 82.5 svh | Three overhead profiles | Scroll to explore in 3D |
| 165 svh | Complete 3D at native angles | Scroll to rotate the profiles |
| 222.5 svh | All cameras turned 37.5° | Continue to the end of the turn |
| 280 svh | All cameras turned 75° | Back to the wheels |

For offset `d` measured in svh, clamp each fraction to [0, 1]. Set `p = 2 × clamp(d / 165)` and select the nearest step. Drive the gallery projection from wheel to profile over `clamp((p − 0.05) / 0.7)`, then from profile to tower over `clamp((p − 1.2) / 0.7)`. Use the shared projection stops (currently 0, 960, 2410). The short rests keep each view legible. Subtract `75° × clamp((d − 165) / 115)` from each native azimuth, converting to radians once. Preserve tilt and zoom. Treat positions within one CSS pixel of an endpoint as exact.

Stage buttons go to the first three offsets. The cue advances to the next stop or returns to zero. Reverse scrolling uses the same mapping. Preserve choices and avoid scroll capture. With reduced motion, round progress to the nearest pose, remove the extra track and turn, jump instantly and point from 3D back to the wheels. Measure on scroll, resize and motion preference changes. Clean up subscriptions, frames and timers on unmount. Avoid a continuous animation loop or a forced reset of browser restoration on navigation.

### 4. Keep demonstration state separate from a real tasting

**Coupling.** The shell owns temporary note choices and the scroll position. Passing them into a draft would bind the sample to an unrelated publication. Use existing session and draft hooks and callbacks. Disable Start until ready. Start and drawer Start request an empty tasting on the current publication. Resume opens the unchanged draft. Keep the existing confirmation dialog, retry and storage recovery. Header sign-in uses the real provider chooser. The illustration never opens a picker or changes entitlements.

**TypeScript review.** Follow Frontend Fundamentals first and Google TypeScript Style second. Use narrow readonly props, named typed handlers, stable IDs and pure progress calculations with explicit units. Keep DOM measurement and painting in effects with cleanup. Separate shell concerns from shared components, keep folders within seven files and avoid imports from stories into production.

## Risks / Trade-offs

- Three simultaneous projections increase rendering costs. Check slow touch scrolling, resize, idle redraw and route exit. Coalesce redundant paints without adding momentum.
- Some tests and stories assume the home wheel reflects the published default. Keep the existing test identities and verify the actual default and first pick after Start. Retain single-design examples on their appropriate wheel or live surfaces. Review the intentional guest board difference individually.
- Shared paths can change during implementation. This change owns guest content, sample composition, guest stories and their assertions. The [overlapping changes](proposal.md#impact) retain ownership of renderer internals, edition contracts, member history, authentication and launch tooling. Serialize edits to shared exports, Home, locale resources, story metadata, catalog data and journey files. Recheck the shared preview contract before wiring dependents.

## Migration Plan

1. Land shared controls and renderer checks first. Wire the guest branch to the verified interface. No data migration is needed.
2. Keep `pages-history--guest` as the production guest reference on board 5. Add permanent typed examples under Pages for all poses, returning guests, recovery and reduced motion. Compare with the captures and the live revision. In the wheel catalog, link each design under Wheel, 2D and 3D with locale and stage arguments preserved. The originating wheel identifies the catalog row only.
3. After combined verification, retire only this temporary story and its exclusive helpers and registrations in the source checkout. Preserve unrelated local work and permanent links. If a rollback is needed, revert the guest composition and associated contract, story and test changes together. Existing drafts and the published catalog remain usable.
