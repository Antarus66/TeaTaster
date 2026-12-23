# Tasks

## 1. Shared controls

This group can start independently. Coordinate shared styles and token generation with typography and chip work.

- [x] 1.1 Add opt-in compact field and rating sizing and reusable inline brewing and label-action compositions under `frontend/design-system/`. Document the API in Components.md. If tokens change, run `npm run tokens`, include generated CSS and update Foundations. Test unchanged defaults and compact rendering.
- [x] 1.2 Add typed atom and molecule stories showing long bilingual labels, focus, errors, disabled states and touch sizing. Inspect with `npm run storybook` and check 28 px desktop fields and distinct 44 px touch targets before screen integration.

## 2. Live tasting

After group 1, serialize Tracking edits with page-infusion-assignment-matrix and workspace layout edits with style-tasting-workspace-as-hanging-scrolls. This group owns control placement and entry paths.

- [x] 2.1 Remove manual assignment triggers in Tracking on every layout. Preserve automatic assignment for unassigned picks. Update tracking, language and phone tests to cover absence, first enable, dismissal, confirmation, hidden assignments, re-enable, bounds and direct wheel corrections. Check temporary matrix story consumers before removing any translation keys.
- [x] 2.2 Compose compact tea, rating, notes and inline brewing in Save and MetadataForm. Test New tea, cancellation, validation, disabled and pending states, measurement persistence across infusion switches and unchanged saved review forms.
- [x] 2.3 Place tracking above brewing in wide LiveWorkspace and keep it reachable for guests. Limit the right panel to localized Selections. Preserve the narrow switcher and phone shortcuts. Update print and responsive journeys to verify tab order, rotation, no duplicate controls, independent scrolling, stable wheel and synchronized picks.
- [x] 2.4 Add permanent typed Live tasting stories with the approved fixture, tracking off, empty and crowded selections, guests, errors, pending, expanded Details and collapsed phone states. Check English and Ukrainian on desktop and phone, including keyboard navigation and a stepper interaction that changes the active group and measurements together.

## 3. Integration and handoff

After group 2, coordinate shared visual references and review merged workspace and matrix contracts before cleanup.

- [x] 3.1 Compare the live stories with all four references in design.md. Check 1440 × 900, 390 × 844, 320 × 568, tablet and short landscape. Run the tracking, language, phone, print, responsive, save and publication browser journeys. Verify the merged placement and automatic prompt match the deltas.
- [x] 3.2 From frontend run `npm run verify:design` and `npm run build`. Follow verification/README.md to investigate differences against the pre-change baseline, review intentional changes individually and record results and gaps.
- [x] 3.3 Only after the production replacement is verified, check references and remove TastingDetailsPrototype.stories.tsx and its exclusive TastingDetailsPrototypeFixture.tsx from frontend/stories. Rebuild and recheck the Storybook index, permanent stories and interactions. Record cleanup and final checks.

## Integration evidence

Verified in `/Users/Andrii/Code/Pet/tt-compact-c2/integration` on `codex/parallel-integration-c2` with local main through `22a3b83`.

- Compared C2 revision 2 with `pages-live-tasting--hanging-scrolls`, `--expanded`, `--change-infusion` and the phone selections in English and Ukrainian. Checked 1440 × 900, 390 × 844, 320 × 568, 768 × 1024, 1024 × 768 and 740 × 360. Preserved main's paper artwork, count-free headings and five-column automatic assignment. The desktop wheel area was pixel-identical to main in all four changed desktop tasting boards.
- Reviewed and updated boards 1, 10, 16 and 18 for the compact left form and right tray, 12 and 13 for phone shortcuts and 9 for the new size tokens and compact controls. The original baseline passed 53 unit, 119 catalog, 19 board and 68 browser checks.
- Integrated verification passed lint, typecheck, 60 unit tests, 131 catalog checks, all 19 boards, production build and all 69 mock-provider browser journeys including publication. The disposable backend passed 25 tests, migration drift and schema checks. Confirmed rotation keeps staged picks and restores focus. Phone checks used browser emulation.
- Removed the exclusive C2 files `frontend/stories/TastingDetailsPrototype.stories.tsx` and `frontend/stories/TastingDetailsPrototypeFixture.tsx` in the source checkout `/Users/Andrii/Code/Pet/tea-taster` after the verified comparison above. The integration checkout had no temporary copies. Shared fixtures, unrelated prototypes and all four reference screenshots were preserved.
- After removal, both rebuilt indexes omitted `pages-prototypes-tasting-details--c-2`. Reopened permanent `pages-live-tasting--hanging-scrolls`, `pages-live-tasting--expanded` and `pages-selections--unnumbered` on integration. Verified the stepper, bilingual phone edits, automatic assignment, keyboard dismissal and focus across rotation. The full design command passed in both checkouts. Integration passed 60 unit, 131 catalog and 19 board checks. The original checkout at bf7c3eb passed 59 unit, 138 catalog and 19 board checks.
- Final integration with main bf7c3eb retained the updated typography. Verified 60 unit checks, 140 Storybook checks, 19 visual boards, production build and 33 targeted browser journeys.
