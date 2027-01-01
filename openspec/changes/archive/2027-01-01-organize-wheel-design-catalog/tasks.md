# Deliver the selected Storybook reading pane

## 1. Preserve the review inventory

Read-only discovery and archive comparison can start independently. Reserve catalog verification and continuity edits for one frontend writer after the integrated edition inventory is available.

- [x] 1.1 Compare the current workspace with the [review inventory](evidence/selection.json) and the [desktop](evidence/desktop.png) and [phone](evidence/phone.png) captures. Record the source checkout, outstanding local changes, all 50 temporary file hashes and owners of linked examples. Preserve originals before any move.
- [x] 1.2 Verify the public registry from `consolidate-wheel-frontend-architecture` and the nine edition examples from `unify-wheel-editions`. Check the eight `TeaWheel` bindings and sole `TeaRoom` against `deduplicate-wheel-compositions`, with separate current and historical Lotus examples.
- [x] 1.3 Add and document independent continuity checks for the 21 original names, 47 view pairs, 93 story destinations across 81 IDs, six prints and 39 wheel studies. Demonstrate failures for a lost variant, wrong arguments, duplicate ID or row, missing edition, broken print and mismatched fixture even when totals agree.

## 2. Establish shared controls and catalog data

After group 1 complete shared work before the reading pane. Coordinate any public design-system edits with the frontend owner. Keep all inventory and print work in Storybook paths.

- [x] 2.1 Verify the shared theme and Heading, Input, Select, Button, Link, Tabs and TabPanel cover the selected interactions. Document reuse and verify any necessary shared extension first in `Components.md` and typed component stories. Run `npm run tokens` and check generated CSS and Foundations if tokens change.
- [x] 2.2 Join the lightweight registry and deterministic samples to typed story, variant and archive references. Test stable sorting, historical aliases, promotion in place, three available views for each current edition and correct partial views for studies.
- [x] 2.3 Preserve the 44 JPEG originals in permanent Storybook ownership with a checked hash mapping. Verify even version-only prints, base-relative links, arguments and language. Document how to add a design or version in `frontend/stories/README.md`.
- [x] 2.4 Implement pure search, filter and selection logic with unit checks for alternate names, case, whitespace, no results, retained explicit choice, view reset and independent locale and order. Verify `npm run verify:architecture` and type checking with no production imports of the catalog.

## 3. Build the permanent story

Group 3 consumes the verified controls and data from group 2. Keep the temporary B story available for side-by-side inspection throughout this group.

- [x] 3.1 Create the typed `Pages/Wheel catalog` reading pane with B's toolbar, single row per design, active state, preview, tabs and version links. Test desktop and phone layouts around the breakpoint and the exact permanent story ID in the index.
- [x] 3.2 Render faithful stills and the three interactive production examples using fixed samples. Verify current and prior composition captions, six infusions, consistent point identities, 3D rotation, resource cleanup and usable original links on preview failure.
- [x] 3.3 Add interaction and accessibility checks for keyboard, pointer, touch, focus, selection announcements, unavailable views, empty results, reduced motion and error recovery. Check all three languages at both sizes and document the expected changes from B.
- [x] 3.4 From `frontend/` inspect B and the permanent entry via `npm run storybook` at 1440 × 900 and 390 × 844 in English, Ukrainian and Czech. Record comparisons and resolve unexplained differences without overwriting baselines.

## 4. Verify integration and retire the temporary wrapper

Only after group 3 coordinate final index, release inventory and continuity edits with their owners. Cleanup belongs exclusively to this change during Apply.

- [x] 4.1 Run `npm run build-storybook` and `npm run test:storybook`. Exercise the local and nested static builds without a backend, account or external service. Open every preserved destination and new version, verify intended content and arguments, and check original print bytes and all available view tabs.
- [x] 4.2 Run `npm run verify:design`, `npm run verify:frontend` and `npm run verify:journeys` with the affected tasting, review, public and admin gateway journeys. Confirm no change to picker order, authorization, production assets or application routes. Record ownership, boundaries, four quality decisions, TypeScript review, checks and remaining gaps.
- [x] 4.3 As the final Apply task, after parity is verified, remove only the reviewed disposable `WheelLibraryPrototype.stories.tsx` and exclusive files under `WheelLibraryPrototype/` whose originals are safely preserved or superseded. Retain changed, ambiguous or shared sources for review. Rebuild, repeat the catalog, design, frontend and affected gateway checks and record the final index, links and artwork results. Verify one permanent catalog entry and zero lost wheel examples.

## Integrated evidence

See the [shared integration report](../2027-01-01-manage-named-wheels/integration.md) for the dependency order, capability checks, database recovery, registry and renderer reviews, Storybook comparisons, strict API matrix and gateway results.

### Prototype retirement

At checkout `e08f7720` plus local work, [the comparison](story-evidence.md) matched the B phone layouts in all three languages and accounted for desktop promotion labels. Pre-removal design and frontend checks passed, including 699 Storybook cases and 19 visual boards. After rechecking ownership, references and all 50 hashes in [the manifest](evidence/selection.json), removed only `frontend/stories/WheelLibraryPrototype.stories.tsx` and the manifest's 49 files under `frontend/stories/WheelLibraryPrototype/`. All 44 print files match their permanent copies. The permanent entry is `frontend/stories/WheelCatalog.stories.tsx`.

The rebuilt static and development indexes each have 616 entries. `pages-wheel-catalog--reading-pane` reopened in all six locale and viewport combinations. The only two removals from the previous 618 IDs were `pages-prototypes-wheel-catalog--b` and `pages-prototypes-wheel-builder--named`. All 116 nested destinations and 44 print hashes passed. Post-cleanup `npm run verify:design` and `npm run verify:frontend` passed with 706 unit cases, 697 offline Storybook checks and 19 visual boards.

The final gateway reports passed 170 journeys with the flags off and 13 with the flags on, including saves, sharing and administration. Both reports contain zero skipped, flaky or unexpected cases. The final build and continuity check passed again after synchronizing the Cloudy Mountains test.
