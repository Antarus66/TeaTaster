# Design

## Context

See [Why](proposal.md#why). `HistoryResults` links to `/tastings/[id]`. Both that route and `/share/[token]` render `Result`, which currently uses plain panels, an inline owner editor and a compact layout that can scroll the document. The live route already has the paper, scrolls and viewport behavior. Both wheels use `AromaCircle`. The current saved renderer already omits the pick callback.

### Approved reference

The user selected **B · Selectable rows, revision 1**, export `B` in `Pages/Prototypes/Saved tasting`, ID `pages-prototypes-saved-tasting--b`. After verification, the temporary prototype was retired. [Open the permanent Saved Workspace story](http://127.0.0.1:6024/?path=/story/pages-review--saved-workspace) when the local catalog is running. The files below preserve it independently.

| Spring Mist, owner | English | Ukrainian |
| --- | --- | --- |
| 1440 × 900, All infusions | [Desktop](references/saved-b-r1-en-1440-all.png) | [Desktop](references/saved-b-r1-ua-1440-all.png) |
| 1440 × 900, infusion 2 | [Desktop](references/saved-b-r1-en-1440-second.png) | [Desktop](references/saved-b-r1-ua-1440-second.png) |
| 390 × 844, All infusions | [Phone](references/saved-b-r1-en-390-all.png) | [Phone](references/saved-b-r1-ua-390-all.png) |
| 390 × 844, infusion 2 | [Phone](references/saved-b-r1-en-390-second.png) | [Phone](references/saved-b-r1-ua-390-second.png) |
| 390 × 844, Details after selecting 2 | [Phone](references/saved-b-r1-en-390-details.png) | [Phone](references/saved-b-r1-ua-390-details.png) |

Source checkout `/Users/Andrii/Code/Pet/tea-taster` at `acab5b279fffeba101057359f6307f8c00ca90d7` plus the untracked `frontend/stories/SavedTastingPrototype.stories.tsx` (selected file Git blob `e0b1a7620e9a2f788f8fb451ec2374d374f1c0d4`). There are no exclusive external fixtures or helpers. Preserve `LiveFixture.tsx`, `historicalWheel.ts` and `springMist.ts`. Keep the selected story until its production replacement passes verification. The screenshots are design evidence, separate from the regression boards.

## Goals / Non-Goals

**Goals**

- Share the visual structure of live tasting. Keep inspection local, consistent across access modes and independent of a draft.
- Keep every recorded infusion and its measurements available for comparison even while highlighting just one.

**Non-goals**

- Changes to history cards, the live form, wheel artwork, draft handling, API payloads, permissions or sharing lifecycle. No new zoom, export or editing of observations.

## Decisions

1. **Share the frame through the design system.** Reuse the paper `Surface`, `ScrollPanel`, `ScrollSummary`, `ScrollTray` and `Landscape` slots. Extend `ReviewRow` with an opt-in centered treatment for its serif heading, wrapping review chips and `ReadingLine`. Use the shared type, spacing, focus and pressed tokens. Provide the spaced read-only rating treatment through `Rating`. Keep the existing defaults for other consumers. Check both variants in typed stories and verify keyboard focus, a single button per row and touch targets before using the extensions. Copying selectors from the prototype would couple features to internal markup.

2. **Keep one mounted review.** Reuse the live grid proportions and `phoneWheel` sizing. The review owns only viewport state, the compact pane and the selected number. Keep the 48 px header, central measured `ReviewWheel` and independently scrolling side panels. Show hills above the left footer and valley below the rows as space permits. At widths up to 1120 px or heights up to 490 px, one panel switches beside the wheel in landscape or below it in portrait. Up to 570 px wide, place the 44 px paper switch above the wheel and the active ruled pane below. Refit on resize and visible height changes. Avoid reading browser globals during server rendering. Reuse shared layout primitives and keep draft-dependent `LiveWorkspace`, `Save`, `Tracking` and `SelectionTray` out of review.

3. **Project saved data once.** Keep `projectReview` and `selectReview` as the data boundary. Use all groups for rows and the selected ID set for highlights. Sort copies of each group's IDs by localized label, breaking ties by ID. This preserves identical labels and repeated choices across groups. Keep reading labels accessible and positioned inside their scroll container. Details shows the current personal tea facts, original localized start, optional rating and multiline notes. An invalid pinned tree retains the recoverable wheel error. Substituting today's catalog would change the record's meaning.

4. **Separate owner actions from display.** Keep `Result` dependent on `Display` and optional action slots. Retain the secondary actions slot and add a separate optional primary slot so a single Taste again button can occupy the Details footer or the phone bottom row. Verify absence of both slots with a public fixture before route integration. The private page owns readiness, archived status, draft prompts, sharing, trash and error recovery. Put its existing correction form in the shared accessible dialog with all recorded groups, even when filtered. Preserve the active row and focus on return. The prototype simulates actions. Production keeps the real Share dialog, trash request and repeat flow. The preview dialogs for those actions introduce no extra confirmation steps.

5. **Keep public access isolated.** Opt the private route into the existing paper treatment at `_app.tsx`. Keep the public branch outside session and draft providers and wrap its own brand and language header with the same surface. Render the same review without action slots or reserved footer space. Preserve public-only fetching, loading, failure and revalidation on focus and page show. Sharing the signed-in header would introduce private dependencies.

## Risks / Trade-offs

- **Short screens and long records** → Check long names, notes, 20 groups, scroll boundaries and visible focus at 320 × 568 and 740 × 360. Allow the last row and the footer to scroll clear of each other. Keep the switch reachable and restore focus if rotation hides a trigger.
- **Existing documentation drift** → The architecture overview mentions zoom. The current wheel navigation requirement governs. The Ukrainian examples and language tests use «пролив», while the existing compatibility spec specifies «настій». Keep the existing localized resources for this visual change and track that discrepancy separately. Avoid hardcoding either wording in the new requirements.
- **False visual differences** → Reproduce the selected fixture with the same wheel snapshot, two groups, Lemon repeated, four stars, both reading lines and notes. The older review fixture encodes some inherited category colors differently. Compare the same snapshot at the same size, language and active infusion. Keep board 4 and 8 data and highlight assertions intact when reviewing changes to their presentation.

## Migration Plan

Verify shared controls and the independent review projection first. Integrate the common result with the slot contract, then connect the two routes separately. Replace temporary coverage with typed production stories and compare them against the references before cleanup. Deploy the shared public asset with the frontend and admin template. Roll back the presentation, story and corresponding reviewed reference changes together if needed. No stored data conversion is required.

## Expanded page background scope

During Apply the user requested B’s paper grain across every page. Share the local fiber asset at the document level, including the catalog, while preserving the contrast of cards, fields and dialogs. Use the same tile over Django admin’s own light or dark background and keep the built-in error pages on paper. Check the rendered background across all routes and review all affected boards.
