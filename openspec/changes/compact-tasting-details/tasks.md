# Tasks

## 1. Shared controls

This group can start independently. Coordinate shared styles and token generation with typography and chip work.

- [x] 1.1 Add opt-in compact field and rating sizing and reusable inline brewing and label-action compositions under `frontend/design-system/`. Document the API in Components.md. If tokens change, run `npm run tokens`, include generated CSS and update Foundations. Test unchanged defaults and compact rendering.
- [x] 1.2 Add typed atom and molecule stories showing long bilingual labels, focus, errors, disabled states and touch sizing. Inspect with `npm run storybook` and check 28 px desktop fields and distinct 44 px touch targets before screen integration.

## 2. Live tasting

After group 1, serialize Tracking edits with page-infusion-assignment-matrix and workspace layout edits with style-tasting-workspace-as-hanging-scrolls. This group owns control placement and entry paths.

- [x] 2.1 Remove manual assignment triggers in Tracking on every layout. Preserve automatic assignment for unassigned picks. Update tracking, language and phone tests to cover absence, first enable, dismissal, confirmation, hidden assignments, re-enable, bounds and direct wheel corrections. Check temporary matrix story consumers before removing any translation keys.
- [ ] 2.2 Compose compact tea, rating, notes and inline brewing in Save and MetadataForm. Test New tea, cancellation, validation, disabled and pending states, measurement persistence across infusion switches and unchanged saved review forms.
- [ ] 2.3 Place tracking above brewing in wide LiveWorkspace and keep it reachable for guests. Limit the right panel to localized Selections. Preserve the narrow switcher and phone shortcuts. Update print and responsive journeys to verify tab order, rotation, no duplicate controls, independent scrolling, stable wheel and synchronized picks.
- [ ] 2.4 Add permanent typed Live tasting stories with the approved fixture, tracking off, empty and crowded selections, guests, errors, pending, expanded Details and collapsed phone states. Check English and Ukrainian on desktop and phone, including keyboard navigation and a stepper interaction that changes the active group and measurements together.

## 3. Integration and handoff

After group 2, coordinate shared visual references and review merged workspace and matrix contracts before cleanup.

- [ ] 3.1 Compare the live stories with all four references in design.md. Check 1440 × 900, 390 × 844, 320 × 568, tablet and short landscape. Run the tracking, language, phone, print, responsive, save and publication browser journeys. Verify the merged placement and automatic prompt match the deltas.
- [ ] 3.2 From frontend run `npm run verify:design` and `npm run build`. Follow verification/README.md to investigate differences against the pre-change baseline, review intentional changes individually and record results and gaps.
- [ ] 3.3 Only after the production replacement is verified, check references and remove TastingDetailsPrototype.stories.tsx and its exclusive TastingDetailsPrototypeFixture.tsx from frontend/stories. Rebuild and recheck the Storybook index, permanent stories and interactions. Record cleanup and final checks.
