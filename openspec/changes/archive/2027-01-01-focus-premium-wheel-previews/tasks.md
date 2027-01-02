# Tasks

The Apply coordinator owns integration, shared edits, canonical task updates, lifecycle actions and prototype removal.
Use this change's design and tasting-styles delta, AGENTS.md and frontend/ARCHITECTURE.md for each group.
Paths below start in frontend/. Record the commit, commands, results and gaps for each group.

## 1. Establish the shared sample contract

The coordinator starts here. Resolve conflicts with standardize-dian-hong-showcase first.
Own src/design-system/profile/styles/menu.ts and its tests. Read catalog.ts, wheels/types.ts and shared/models/wheel/publication/edition.ts.

- [x] 1.1 Model published and temporary samples separately. Retain the exact edition, composition, title and stable key.
- [x] 1.2 Verify eligibility, Lotus, duplicate designs, disabled entries and legacy examples with unit tests. Publish the tested type for group 2.

## 2. Build the shared preview

After 1.2, two workers can use the typed sample independently.
The scene worker owns a new subdirectory under src/design-system/organisms/StyleGallery for the scene, tests and stories.
Read ProfileScene, AromaCircle, profile/dianHong.ts and stories/wheelCatalog/Scene.tsx.
The dialog worker owns SampleSheet.tsx, StyleGallery.module.css and isolated panel tests.
Read the selected story, design-system/Components.md and tokens/README.md.
Agree on a scene with one sample and one View. Test the panel with a local substitute until integration.

- [x] 2.1 Render the matching locked wheel and review projections. Verify current Ink currents, Lotus and historical identities with deterministic stories.
- [x] 2.2 Verify rotation, zoom, reset, isolation, localized failure and disposal in the scene tests.
- [x] 2.3 Build the selected top tabs and responsive square with shared controls. Remove the second picker. Test initial state and keyboard operation.

## 3. Integrate and verify the chooser

The coordinator connects both parts after 2.1–2.3. Own StyleGallery.tsx, SampleSheet.tsx and gallery stories and tests.
Use the existing gallery trigger, picker and focus contract. After 3.1, a browser worker can perform 3.3 alongside 3.2.

- [x] 3.1 Connect locked offers to one preview. Verify All wheels, Close, Escape, focus, camera reset and granted selection.
- [x] 3.2 Update permanent Style gallery stories, .storybook/catalog.spec.mjs and src/design-system/Components.md. Check all views and failure states.
- [x] 3.3 Update browser/profile/{styles,style-release}.spec.js, browser/tasting/availability.spec.js and browser/tasting/editions/{order,flowing}.spec.js. Run affected gateway journeys. Record access, order, isolation and draft checks.

## 4. Review the integrated result

The coordinator runs final checks serially because builds share output directories. Follow verification/README.md and stories/README.md.

- [x] 4.1 Run npm run storybook. Compare the permanent dialog with A at 1440 × 900 and 390 × 844 in English, Ukrainian and Czech.
- [x] 4.2 Record artwork, measured space, tab order, touch, keyboard, reduced motion and error recovery. Review typing and the four architecture decisions.
- [x] 4.3 Run npm run verify:design and npm run verify:frontend separately. Repeat affected gateway checks. Validate this change strictly and record results.
- [x] 4.4 After the replacement passes, remove only stories/PremiumPreviewPrototype and its exclusive references. Confirm the permanent stories still open. Recheck the catalog and record results.

## After Apply

Reconcile overlapping requirements before sync. Archive after verification. Keep the proposal PR open until then.
Follow docs/local-pr-verification.md and the repository approval and merge rules.

Revision 2 comparison on the integration worktree opened Ink currents in English, Ukrainian and Czech at 1440 × 900 and 390 × 844. Full wheel, named profile and keyboard 3D rotation passed. Focused gallery, sample and scene tests passed with 17 tests.

The permanent gallery stories are organisms-style-gallery--locked-publications, --locked-profile and --locked-tower. Comparison with revision 2 covered English, Ukrainian and Czech at 1440 × 900 and 390 × 844. The illustration measured 720 × 720 CSS pixels on desktop and 360 × 360 on phone. The current Ink bands, named profile and 3D keyboard rotation passed. Renderer failure and retry passed in PreviewScene.test.tsx. The pre-cleanup design run passed 934 catalog tests and 19 visual boards. The temporary story, CSS and PreviewScene fixture were removed. The index now contains the three permanent stories and excludes the temporary story. The profile and tower stories reopened successfully. Post-cleanup verification remains in progress.

The gateway shard passed 86 journeys and its 15 flag-enabled profile journeys. Provider checks passed. The preview also rotated with a simulated touch gesture on a phone with reduced motion enabled.

Post-cleanup npm run verify:design passed 832 unit tests, 935 catalog checks and 19 visual boards. The current catalog excludes the retired prototype.

The post-cleanup frontend verification passed source checks, 832 unit tests, 935 Storybook checks, 19 visual boards, the production build and continuity checks. The gateway shard and flag-enabled journeys passed.
