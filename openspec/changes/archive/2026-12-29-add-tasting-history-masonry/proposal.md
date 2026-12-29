## Why

One tall tasting leaves an empty band below its shorter neighbor. In the approved example, Jade Dew can start 167 px earlier while every aroma remains visible.

## What Changes

- Adopt **B · Square masonry**, revision 1, Storybook `pages-prototypes-history-tiles--b`. Place each successive tasting below the shorter column, starting on the left when tied.
- Keep the square minimum height, 16 px gutters, wrapping chips, saved profile and single card link. Retain one chronological column on narrow screens.
- Reflow when results or card sizes change. Preserve newest-first reading and keyboard order.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tasting-history` — define placement and reflow for unequal card heights.

## Impact

The frontend history feature owns layout inside `HistoryAlbum`, called by `HistoryResults`. Keep the ordered results input, tasting IDs, links, calendar, filters and pagination unchanged. Reuse RecordCard, ProfilePreview and existing spacing tokens. Add permanent Storybook and gateway coverage. No new dependency, API, backend, flag or storage change.

**Parallel implementation.** The album from `add-tasting-history-profiles` is already available in cf36d488. No outstanding prerequisite. This change owns `frontend/src/features/history/components/HistoryAlbum/` and its placement tests. The calendar change `add-tasting-history-calendar` owns the outer frame. Both earlier plans describe equal-height rows. Keep those cases and add independent uneven-height scenarios. Serialize any edits to shared history stories, browser tests and reference boards with their owners. Layout tests can proceed independently of calendar work.
