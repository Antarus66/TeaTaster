# Storybook evidence

## Reviewed source and inventory

At e08f7720d8d1c0e8c05e08b02a5944ef6ab7a602, the workspace includes local gallery, Shino, profile, foundation, token and visual-reference edits, concurrent infusion and mist studies, and untracked Ink wheel, wheel builder and wheel library files. Preserve the unrelated edits and studies. The [selection record](evidence/selection.json) lists all 50 source hashes. A byte-level SHA-256 comparison matched all 50 files, including 44 JPEGs. No files moved during this check.

Using Node 24 and `npm run storybook -- --port 6392 --ci`, Chromium rendered `pages-prototypes-wheel-catalog--b` in English, Ukrainian and Czech at 1440 × 900 and 390 × 844. All six renders showed 21 sorted names, 21 / 21 and no horizontal page overflow. English captures matched the approved [desktop](evidence/desktop.png) and [phone](evidence/phone.png) files byte for byte.

All 81 referenced story IDs resolved in the initial development index. The reference set contains 47 primary design/view pairs and 93 distinct story destinations including view arguments, plus six archive prints.

| Owner | Referenced IDs |
| --- | ---: |
| Storybook Aroma Atlas, Shino, Ink wheel and Independent wheel studies | 24 + 10 + 3 + 2 |
| Design system ProfileScene and Flowing stories | 23 + 1 |
| Storybook LiveTasting and CitrusProjections | 9 + 4 |
| Storybook Design Study and Tea Journal | 3 + 2 |

Storybook owns the reading pane, printed examples, inventory and tests. The design system retains the renderers. Protected studies and original handoff files remain independent of the selected wrapper.

## Independent checks

The 44 permanent copies in `frontend/stories/wheelCatalog/prints/` match the reviewed bytes. `frontend/.storybook/wheels/originals.json` retains expected filenames and SHA-256 values, per-view IDs, arguments and version labels independent of runtime data and the change directory. `originals.spec.mjs` checked those assets and every original story ID against the initial static index. Its deliberate regressions rejected a duplicate design, duplicated or absent ID, changed composition, lost edition, lost variant, wrong view arguments, missing print and replacement names. Both tests passed. The permanent pane will be checked against the same expectations after integration.

## Permanent reading pane

The verified index contains one `pages-wheel-catalog--reading-pane` entry. The nine stock designs derive their rows from the public registry and deterministic edition fixtures. All supply three views. The eight non-Room examples use TeaWheel with 136 outer choices. Tea Room keeps TeaRoom. Historical Lotus uses a named TeaRoom version on all three tabs. The earlier Minimalist wheel remains a separate archive. All three former Trial rows now say Published and retain their prior ProfileScene and study links. The empty Trial filter remains available.

The [new desktop](evidence/reading-pane-desktop.png) and [Ukrainian phone](evidence/reading-pane-phone-ua.png) use the approved B proportions. Development Storybook at port 6392 rendered both entries in English, Ukrainian and Czech at 1440 × 900 and 390 × 844. Each language had a byte-identical initial phone capture. Only the visible status labels changed on desktop. Selecting a published design updates its source and links, and current Lotus now renders the actual grouped artwork. The prototype used its earlier still. The shared Heading, Input, Select, Button, Link, Tabs, TabPanel and Alert covered the controls and fallback. No theme or token extension was necessary.

- **Readability.** Separate modules own the sorted row model, localized labels, edition links, studies, selection and active scene.
- **Predictability.** Preserve the explicit stable ID when filters temporarily hide it. Reset the view on design changes and keep selection across view changes. Loading and failed previews leave original links usable.
- **Cohesion.** Storybook owns local fixtures, artwork, links, tests and responsive layout. Production owns renderer behavior and the edition resolver.
- **Coupling.** Only a story entry depends on the reading pane. The production graph has no catalog, account or OpenSpec dependency. The inventory never reads a visitor's active tasting.

TypeScript uses the shared view union, template literal story and print targets, an exhaustive record of view references for each DesignId and a mapped union requiring a view on standalone rows. The model tests cover aliases, sorting, partial views, fallback and retention. Typecheck and the architecture suite passed after integration.

The 11 dedicated Playwright checks passed against the independent static build. They exercised all 47 view pairs, selection, focus, localized controls, trial empty state, touch, reduced motion, disabled canvas drawing and failed stills. Widths covered 1440, 821, 820, 390 and 320 pixels. The three promoted drawings and current Lotus each showed 136 choices and 39 observations on both projections. Arrow keys rotated the tower and selecting another row removed its canvas. The nested offline build retained all story IDs, language and view arguments, as well as all six byte-checked originals, including version-only prints. A separate nested traversal opened 115 original and current URLs, including all 93 original destinations and each Atlas plate and initial view, with no page errors.

The production Storybook language toolbar preserved the selected Shino row, 3D tab and current target while switching from English to Ukrainian to Czech. The link's locale changed at each step. A focused rerun passed all 17 catalog and named wheel checks, including a real second Storybook tab under `/review/catalog/`. It opened the Czech Bamboo crown 2D story and left the selected design and tab intact. The four interactive examples had the identical 136 unique choice IDs across Wheel, 2D and 3D. A pixel comparison against B located all desktop changes inside the two visible promoted status labels, at x 261–341 and y 582–594 or 834–846.

## Final verification after prototype retirement

All 50 reviewed inputs matched the selection manifest and the preserved copy before removal. The permanent entry is `frontend/stories/WheelCatalog.stories.tsx`. Development and static Storybook each indexed 616 stories, with one `pages-wheel-catalog--reading-pane`. The two entries absent from the immediately preceding 618-story index are `pages-prototypes-wheel-catalog--b` and `pages-prototypes-wheel-builder--named`. All 44 local JPEGs matched the reviewed hashes again.

After retirement, English, Ukrainian and Czech rendered 21 sorted names and the initial preview on both desktop and phone. The phone comparisons had zero changed pixels. Desktop differences remained inside the two status labels. Changing languages in the manager preserved Shino, 3D and its localized destination. A fresh nested static traversal under `/review/catalog/` passed 116 of 116 URLs, including all 93 originals, 16 current reviews, four public towers, two historical Lotus projections and the saved Lotus wheel. The latter retained 120 outer, 10 taste/texture and 12 character choices. All 39 dedicated study IDs and the 12 additional Atlas view arguments remained reachable.
