# Design

## Context

See the [proposal](proposal.md), [history requirements](specs/tasting-history/spec.md) and [timeline contract](specs/api-resources/spec.md). The current timeline contains a summary and distinct choices per result. It cannot tell whether Lemon was selected once or on five different infusions. The owner result already resolves the publication, group numbers, picks and nullable strengths. The prototype supplies those fields from local samples.

### Selected design

**B · Square album, revision 2.** The user revised the selected prototype (`pages-prototypes-history-cards--b`) during Apply. Keep its album proportions and saved projection. Float the square at the top right of the body on every screen. Flow chips beside and below it. The whole card opens the saved tasting. Remove the separate inspection target and popup. The revision 1 references below document the original selection.

| Reference | English | Ukrainian |
| --- | --- | --- |
| Desktop, 1440 × 900 | [Two columns](references/b-1440-en.png) | [Two columns](references/b-1440-ua.png) |
| Phone, 390 × 844 | [Single column](references/b-390-en.png) | [Single column](references/b-390-ua.png) |

The [original popup](references/b-infusion-2.png) is retired. Spring Mist still has ten chips and 23 observations across four infusions. Individual infusions remain available on the saved tasting page. Use [Square Album](http://127.0.0.1:6047/?path=/story/pages-history--square-album) and [Many Aromas](http://127.0.0.1:6047/?path=/story/organisms-history-album--many-aromas) to verify revision 2.

Revision 2 has [desktop](references/b2-desktop.png), [phone](references/b2-phone.png) and [32-aroma](references/b2-wrapping.png) examples.

Source checkout `/Users/Andrii/Code/Pet/tea-taster`, branch `main`, HEAD `a5e5825a8afd43c554bc2a77b93ca6d785a48779` with local edits. The original story was untracked. Apply preserved it until the parity check passed. Under `frontend/stories/HistoryCardsPrototype/` the temporary files were `HistoryCardsPrototype.stories.tsx` (export `B`), `Cards.tsx`, `ProfilePreview.tsx`, `cards.module.css` and `ceremonies.ts`. Apply retired these five files and kept the shared catalog, other studies and references. See [verification](verification.md#revision-2).

## Goals / Non-Goals

- Give the thumbnail and owner review the same saved measurements and artwork at different scales. Bound list work to the visible page.
- Keep the existing private timeline, tea link, seven criteria, chronology, draft actions, archive and pagination. The calendar has its own change.
- Exclude editing, 3D controls on cards, new style selection, generated screenshots of real tastings, new storage, public data and authorization changes.

## Decisions

### Display contract

Extend `v2_timeline` additively in both JSON and vendor `data`. Preserve the exact session template, query parameters, page links and row review controls. A separate detail request per row would fetch private fields the list does not use. A design key alone loses earlier editions and renamed sectors.

| Field | Source and invariant |
| --- | --- |
| `profile_faces[]` | Exactly one entry per distinct publication referenced on this page. Key by the saved wheel version’s positive `publication_id`. Include its `revision`, original `edition` when present and nullable `drawing`. Two publications with the same style, revision or name stay separate. |
| `drawing` | A typed display description of the pinned face. Preserve ordered leaf slots, ring membership, stable IDs, localized labels, resolved colors and category spans with depth, family keys and styling needed by the artwork. Encode a span with the range of its descendant slots. Keep unpicked slots for alignment. Exclude the nested wheel resource, publication management data, options, previews and alternative versions. Null explicitly means the drawing is unavailable. |
| `results[].profile` | The saved `publication_id` and ordered `groups`. Each group has its actual `number` (1–20) only if tracked, ordered `picks` by saved ID and an optional sparse `intensities` map of recorded levels 1–5. Preserve empty groups, holes and repeated IDs across groups. Omit measurements and notes. |
| Existing row fields | Keep `tracking`, localizable start time, current tea metadata, optional rating and distinct `choices`. The footer counts recorded groups for tracked rows. The filter vocabulary remains owner-wide. |

Use a compact display model once per publication. Keep the renderer’s layout math on the client. A picture generated on the server would lose local language switching, access to individual occurrences and the ability to reuse the current artwork. A full wheel tree on each row would duplicate much of a 20-result page.

### Read only the owner's page

The route in `tea/features/tastings/urls.py` reaches `VersionedTastingListView.get`, `_read_timeline`, `get_timeline` and `TimelineSerializer`. Keep validation and pagination in their existing owners. In `queries.py`, use the active owner scope, filter and slice by descending start and ID before collecting profile data. Keep the existing owner-wide aroma lookup isolated from the page’s faces. Reuse the published versions and loaded translations for referenced IDs through the existing wheel readers, `display_root` and `display_edition`. Avoid lazy translation lookups per version.

Batch groups and picks for only those row IDs, including groups without picks. Order groups by key, keep pick order by primary key and preserve the original first-occurrence chip order. Convert internal group key zero to the unnumbered set. Never infer strengths from chips. Explicit history serializers expose only the table above. No new locks, writes, transaction span, migration or cache. Assert constant query count for one versus twenty results, no extra queries during serialization and no reads of another owner’s records. Exercise a page with distinct publications as well as a shared one.

### Render the same profile at two sizes

- Narrow validated inputs into a read-only face and groups. Adapt the face to the shared wheel layout and profile model once per page publication. Reuse the review edition resolver, `wheelName`, `sceneGeometry`, camera and 2D painters. Include the full saved sector order before projecting selected outer IDs. Verify the adapter against `projectReview` and `reviewProfile` for the same saved result. Do not copy angle or intensity calculations into history.
- Use the existing detailed midpoints, including Shino and the grouped designs. The overhead view retains one occurrence per outer pick. An unset strength plots at level 4 while remaining unset in accessible descriptions. Inner choices can highlight their own rings and stay in the chip list. They never become outer points.
- Use a lightweight shared 2D preview with an accessible image label. Defer offscreen drawings while reserving the square. Avoid camera controls, 3D resources, animation loops and per-card workspaces. Reuse immutable face preparation within the current page. Release obsolete work and private state on replacement or sign-out.
- Stretch the hit area of the native tea name link to `/tastings/{id}` over the entire card including padding with its positioned pseudo-element. Keep the date, aroma list and preview as separate readable content. Disable prefetch. Provide a card-wide keyboard focus outline. The square, chips and metadata introduce no additional focus stops, click handlers or popup controls. Keep the original numbered infusions available on the saved tasting page.
- Distinguish no outer observations from unavailable artwork. Keep the pinned face and a localized empty state in the first case. On a null drawing or rendering failure, keep the card readable and linked with localized feedback. Keep Retry for a failed page load. Never substitute a different wheel.

### Album and page integration

Use the results container width so the same grid fits with or without a side panel. At 880 px use two 432 px cards with a 16 px gap. Switch to one centered column capped at 490 px for narrow containers. At 390 px the insets leave 358 px. Float a square at the top right under the tea metadata, about 57% of the inner width on wide cards and 53% on phones. Inline chips fill the space on the left and flow across the full width below the square. Keep the footer below both with a flow root. Prefer a square card and let the content increase its height. Align card tops and let the next row follow the tallest card.

Build with `RecordCard`, `Heading`, `Link`, read-only `Rating`, `ChipList`, history `FlavorChip` and semantic tokens. Preserve the 12 px date, 22 px desktop and 19 px phone tea link, optional metadata, versioned colors and ruled footer. Localize English, Ukrainian and Czech, including control names, counts and errors. Keep the existing loading, error, empty and filtered recovery branches of `HistoryResults`.

**Integration with `add-tasting-history-calendar`.** Both deltas replace “History first on member home”. Both pending deltas now describe the same frame. This change replaces those measurements and the old phone header arrangement. The calendar owns its outer frame, filter placement, day chip, sticky or stacked month and month state. At integration and before either later sync, merge the shared requirement against the then-current main text. Preserve those calendar scenarios wherever present and the album inside the 880 px results area. Verify the narrower results column around the calendar’s 960 px breakpoint and the first visible tea and date on phones. Neither proposal requires the other to ship first.

### Client boundaries and evidence

- **Readability and cohesion.** Keep group validation and mapping in history models, the album and linked tasting ID in the history feature, rendering in the design system and geometry in shared models. Keep companion stories and tests with their owners. Use the existing page composition in `frontend/stories/shell/History.stories.tsx`. Preserve the seven-file rule.
- **Predictability and coupling.** Use public design-system and shared model APIs. No import from the review feature or from Storybook in production. The existing `useHistory` cancellation and account boundary must also discard obsolete drawings. Only deliberate link activation requests a saved tasting. Keep the original negotiated document for paging. Calendar-only reads should discard face data immediately after extracting their date summaries.
- **TypeScript.** Derive both 200 media aliases from the exact GET operation in `features/history/types/`. Preserve explicit `Promise<TimelineDocument>` and `Promise<TimelineResponseV2>` on `followTimeline` and `readTimelineV2`. Map vendor data in `loadHistory` to an explicit readonly result containing the presentation model, tea types and original document. Use discriminated drawable, empty and unavailable states. Validate publication joins, unique group numbers, pick membership and strengths after shared HTTP validation. Reject invalid payloads or cross-row references. Never bypass strict validation with assertions or synthetic data.
- **Evidence.** Add independent examples and malformed controls in `frontend/verification/openapi/cases/`. Strict `npm run api:verify` must exercise both 200 media, mixed and repeated pins, filtered and empty pages, untracked and sparse groups, unavailable faces and 400/403/406 problems. Compare with owner detail through real requests in the test harness. Keep those comparison requests out of normal list traffic. Record method, template, media, status, validator execution and candidate fingerprints. Require production stories for passive thumbnail, wrapped chips and linked cards.

## Risks / Trade-offs

- **Larger timelines** → Measure raw and compressed responses for one and twenty publications, first visible paint, scrolling and cleanup. Measure the calendar’s 41-result month when present. Compare with the pre-change page. Deduplicate faces and avoid constructing scenes for calendar reads.
- **A plausible but incorrect drawing** → Compare publication identity, face slots, selected IDs, coordinates, pigments and recorded levels with owner review across old and new designs. Include two ceremonies sharing a face but differing in strengths. Verify that changing language preserves the drawing.
- **Concurrent work** → Freeze the table above and a review parity fixture first. Backend reads and shared drawing can then proceed independently. Serialize generated API output, wheel registry or painter edits, calendar integration and visual references as identified in the [proposal](proposal.md). Integrate cards only after the contract and renderer tests pass.

## Migration Plan

Ship the extended read contract and regenerated client as a verified pair. Check existing consumers against additive fields and deploy the compatible server before the dependent client. Keep the previous client available for rollback and revert it before removing the server fields. Existing publications, saved tastings, grants and drafts require no conversion. Remove the temporary story only after production parity and final verification during Apply.
