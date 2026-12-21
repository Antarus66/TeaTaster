# Tasks

## 1. Shared SVG label

- [x] 1.1 Add a typed arc label in frontend/design-system, export it and document its inputs in Components.md. Test centered placement, opposite sweeps, unique references across two SVGs and unchanged text order after a locale switch.
- [x] 1.2 Add typed Storybook examples using the wheel theme for both directions, long translations and a narrow band. Inspect the rendered arcs and confirm glyph angles vary along a word.

## 2. Wheel rendering and interaction

- [x] 2.1 Derive direction, radius and fitted length from the layout. Test angles at and around 90 and 270 degrees, nested depths, the 28-unit family size and 88% family arc limit.
- [x] 2.2 Integrate the shared label into AromaCircle for families, subgroups and taste choices. Assert 36 curved labels on the current live fixture and unchanged radial text. Check a different saved hierarchy using its own counts and colors.
- [x] 2.3 Extend live browser tests for hover, focus, selected emphasis, pointer and touch hits on glyphs and keyboard toggling. Verify saved and public wheels preserve original names and read-only behavior through filtering and translation.
- [x] 2.4 Update permanent Live tasting and Review stories with deterministic fixtures. Run npm run storybook from frontend and compare with Option C revision 1 in English and Ukrainian at 1440 × 900 and 390 × 844. Verify complete captions, stable dividers and upright lower words. Remove CurvedLabelsPrototype.stories.tsx once permanent coverage matches.

## 3. Integration verification

- [x] 3.1 Run the applicable app, phone, review and share journeys with the documented mock login setup. Record passing tests and any skipped coverage.
- [x] 3.2 Run npm run verify:design from frontend. Inspect each affected board following verification/README.md, accept only reviewed typography differences and rerun to confirm a clean result. Report story names, viewports, locales and remaining gaps.

## 4. Family weight refinement

- [x] 4.1 Apply Option B with weight 400 for top-level families and 650 for subgroups. Assert both in tests and permanent stories. Compare English and Ukrainian live and review wheels on desktop and phone, retire the family weight prototype, review affected references and rerun browser journeys and npm run verify:design.
