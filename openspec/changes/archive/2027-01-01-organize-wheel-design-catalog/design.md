# B · Reading pane for wheel designs

## Context

The user selected revision 1 of **B · Reading pane** in `Pages/Prototypes/Wheel catalog`, export `B`, ID [`pages-prototypes-wheel-catalog--b`](http://127.0.0.1:6024/?path=/story/pages-prototypes-wheel-catalog--b). See the [desktop capture at 1440 × 900](evidence/desktop.png), [phone capture at 390 × 844](evidence/phone.png) and [original destinations and source hashes](evidence/selection.json). These are review records and remain outside the build.

The review used checkout `e08f7720d8d1c0e8c05e08b02a5944ef6ab7a602` with local Storybook and Shino edits. The untracked catalog and Ink wheel studies are part of the reviewed workspace. The commit alone cannot reproduce it. The original shows six published designs, three trials, eight studies and four archives. Each of the 47 design/view pairs has its own destination. Versions expand that set to 93 distinct story destinations across 81 story IDs plus six archive prints.

## Goals / Non-Goals

**Goals.** Keep one permanent starting point, one selectable line per name and direct access to every original story and print. Match the selected hierarchy and behavior while using the integrated edition data. Document how a contributor registers one design or adds a version.

**Non-goals.** No new customer page, revised picker, authorization change, new public edition or global Storybook navigation rewrite. Studies keep their original fixtures. No dependency from production code to Storybook.

## Decisions

### 1. Derive published rows from the frontend registry

Storybook owns `frontend/stories/WheelCatalog.stories.tsx` and the grouped example under `frontend/stories/wheelCatalog/`. Use one typed fullscreen story at `Pages/Wheel catalog` named `Reading pane` (`pages-wheel-catalog--reading-pane`). Individual component, profile, page and prototype stories keep their existing IDs. Grouping by separate 2D and 3D sidebar branches would split a design across several locations.

Read the public lightweight design index provided by `consolidate-wheel-frontend-architecture`. Consume the verified local samples and stories from `unify-wheel-editions`. Keep the assignment from `deduplicate-wheel-compositions` intact. The eight current non-Room editions use `TeaWheel`. Tea Room uses `TeaRoom`. Validate against the integrated fixture identities and artwork, including current Lotus folio. Derive current captions from those samples. A parallel handwritten list of active wheels would drift when the next edition appears.

Add only Storybook metadata for destinations, variants, archive images, historical aliases and standalone studies. Join by stable design ID, never by translated label or shared aroma count. Use a typed, readonly record checked with `satisfies`. Distinguish a local print from a story ID with optional arguments. Require all three views on current rows and at least one on a historical row. Keep the existing `wheel`, `profile`, `tower` order and one canonical English sort across languages. Use separate stable keys for archived Minimalist and current Glazed Cup.

Promote Ink currents, Mountain fan and Ripple pools in place. Keep their earlier examples under the relevant views. Preserve the earlier two-ring Lotus folio as an explicitly historical version even where a current story changed its fixture. Include both Lotus examples in the continuity checks. Preserve the Trial filter for future studies even when it yields zero matches. One hidden or locked product offer still has a catalog row.

### 2. Preserve B's reading and selection behavior

- Keep the heading, live matching/total count, search and status control above the body. Retain the left list with thumbnail, name and status and a sticky right pane with heading, view tabs, one large preview, source caption, primary destination and named versions.
- At 820 CSS pixels and below put the heading and count first, search and filter together, then the preview above the independently scrollable list. Keep the selected phone proportions, including the 34vh preview bound and 42vh list limit. Check long Ukrainian and Czech labels, zoom and focus without clipping content.
- Search trimmed, case-insensitive names, sources, story names and variant labels. Combine with All designs, Published, Trial, Study or Archive. Derive visible rows, count and effective selection together. Remember the last explicit choice while temporarily showing the first match. Hide the pane when empty. Start each newly selected design at Wheel or its first available tab. Keep the current row on a view or language change.
- Use the real theme, semantic tokens and shared `Heading`, `Input`, `Select`, `Button`, `Link`, `Tabs` and `TabPanel`. Extend and document a shared control with typed examples first if a gap is proven. Give the active row a pressed state, keep focus visible and announce count changes. Preserve keyboard tab navigation, touch, accessible image captions, reduced motion and error recovery. Use the existing localization mechanism with English, Ukrainian and Czech text.
- Preserve B's single active preview. Keep local stills for static examples with direct links to the full stories. Keep the three interactive examples on the real locked wheel and review scenes with six deterministic infusions, matching observations and 3D rotation. Resolve their published designs through the shared registry. Never derive them from a visitor's current tasting. Mount only the selected scene, dispose it on change, and leave the link and list usable after rendering failure.

### 3. Preserve original destinations and assets

The evidence file is an independent comparison record. The permanent checks should compare identities, intended arguments, localized links, artwork and reachable targets. Maintain the reviewed expectations in the frontend verification harness so a future OpenSpec archive cannot break a build. A count alone cannot detect a missing study or a link that opens the wrong tab.

Resolve links relative to the Storybook base, retaining arguments such as `initial:profile`, the current locale and direct access to each original example in a separate tab. Test development and static builds under a nested path without an API, session or external services. An unavailable or missing target must fail verification with the owning row and version. Keep full prints locally accessible, including prints reached only through Other versions.

Retain the complete 21-name baseline, 47 view pairs, 93 story destinations and six archive prints as a minimum, with additional publication and historical examples as needed. Check the 39 dedicated studies individually, including 24 Aroma Atlas, ten Shino, three Ink and two independent wheel stories. Keep the design handoff sources and originals independently navigable. Use the existing coverage and continuity checks to enforce this alongside the new story.

### 4. Review frontend boundaries

- **Readability.** Separate the typed row builder, filter and selection functions, localized presentation and active preview. Keep each directory within the frontend source-file limit.
- **Predictability.** Derive selection from stable IDs and local inputs, with explicit loading, empty and failed states. Effects own only preview resources and cleanup.
- **Cohesion.** Keep catalog-only layout, navigation, fixtures and tests together. Keep each production renderer and its contract with the design system.
- **Coupling.** Use public design entries and deterministic story fixtures. Exclude private feature state, live requests, admin configuration and the planning snapshot from the build. Verify the app imports no collection metadata or archive bundle.

## Risks / Trade-offs

- **Data changes after selection.** Compare against B with the original examples first. Document the three status updates, new composition captions, corrected Lotus data and additional version links separately. Keep the approved layout and existing artwork.
- **Duplicate ownership of stories or checks.** Start read-only inventory independently. Integrate after the edition owner verifies the nine current designs and relinquishes active stories, shared docs and continuity edits. Coordinate release inventory with the owners named in the [proposal](proposal.md).
- **Local artwork can be lost during cleanup.** Verify source hashes, inventory each asset and preserve the original bytes at a durable location before removal. Retain and investigate changed or shared files. An unavailable original blocks a claim of full parity.

## Migration Plan

1. Preserve and compare B in the original workspace. The temporary source is `frontend/stories/WheelLibraryPrototype.stories.tsx` plus `frontend/stories/WheelLibraryPrototype/{Library.tsx,Preview.tsx,inventory.ts,labels.ts,library.module.css,prints/}`. The 44 JPEGs include six original `atlas-a.jpg` through `atlas-f.jpg` prints and 38 stills and thumbnails. Transfer every unique asset to permanent Storybook ownership with a verified mapping.
2. Keep the independently owned `frontend/stories/InkWheelPrototype.stories.tsx`, `InkWheelPrototype/`, `frontend/stories/profile/{glazedCup.ts,profileFixtures.ts}`, Shino studies, all linked stories and `design-handoff/prototypes/{aroma-atlas,tea-profiles}/`. Preserve all three Atlas revisions. Shared renderers and fixtures stay with their owners.
3. Build the permanent entry and run both stories for comparison. Check identity coverage, actions, locale, accessibility, browser and static behavior. Document permanent navigation and the former review ID. On failure retain B and repair the replacement before cleanup.
4. Only at the end of Apply remove verified disposable catalog sources and redundant temporary assets. Exclude just the retired B wrapper from the expected index and recheck all original destinations, archive bytes and the new entry. Restore the reviewed files from the preserved originals if cleanup causes a regression. No database or application rollout is required.
