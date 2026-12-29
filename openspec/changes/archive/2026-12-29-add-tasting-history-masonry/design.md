# Design

## Context

[Proposal](proposal.md) · [Acceptance scenarios](specs/tasting-history/spec.md)

**B · Square masonry, revision 1** — [open the selected story](http://127.0.0.1:6047/?path=/story/pages-prototypes-history-tiles--b). Reviewed in `/Users/Andrii/Code/Pet/tea-taster` on main at cf36d488. The untracked `frontend/stories/HistoryTilesPrototype.stories.tsx` contains export B, the placement experiment and all exclusive fixture logic. Keep this one file available until Apply proves parity. Preserve the shared `stories/history/album.ts` and `savedWheels.ts`.

| Capture | English | Ukrainian |
| --- | --- | --- |
| Desktop 1440 × 940 | [Album](references/chosen-b-en-1440.png) | [Album](references/chosen-b-ua-1440.png) |
| Phone 390 × 844 | [Album](references/chosen-b-en-390.png) | [Album](references/chosen-b-ua-390.png) |

All four captures matched the selected version byte for byte after pruning. The fixture isolates six cards beneath the heading. Spring Mist has 40 aromas to force uneven heights. Start is inert and the surrounding calendar and filter bar are omitted. Verify those in the integrated page.

## Goals / Non-Goals

Fill gaps between cards while keeping every saved aroma, the passive projection, one link, and keyboard and reading order. Keep the existing results width, square minimum and responsive calendar. Leave requests, page boundaries, saved measurements, filters and card internals unchanged.

## Decisions

- **Cohesion and coupling.** HistoryResults already supplies an ordered results array. HistoryAlbum owns placement within that area. Keep the existing public props, RecordCard, ProfilePreview and the 16 px spacing token. No shared primitive or new package is needed. The outer calendar breakpoint and album container breakpoint remain independent.
- **Readability.** Separate a pure typed placement calculation from DOM measurement. Given ordered heights and the resolved gap, return column and vertical offset per index plus the occupied height. Start both offsets at zero. Choose the smaller offset, favor left on ties, then advance only that offset by the measured height plus gap. Subtract the last gap from the maximum offset, returning zero for no cards.
- **Predictability.** Maintain one keyed list in timeline order. Splitting it into column lists would change keyboard traversal and remount cards on reflow. Let CSS retain the width, aspect ratio and single-column rules. Above 758 px of results width, position measured cards in the two slots and reserve the computed height. At 880 px each slot is 432 px. The 599 px first card leaves room for Jade Dew below Golden Yunnan on the right, with Silver Needle next on the left.
- **TypeScript and effects.** Keep measurements and offsets local to the album. Use typed element refs keyed by tasting ID. Measure border boxes after layout, batch reads before writes and ignore unchanged sizes. Observe card size and container width changes. Refresh membership on result replacement, disconnect observers and cancel queued work on cleanup. Clear offsets and height on single-column transition and while measurements are invalid. Keep ordinary grid flow available during server rendering and when observation is unavailable. Reuse the current link and focus styling without adding click handlers.

## Risks / Trade-offs

Changes in language, fonts or available width can move cards. Verify stable focus, no clipping and no repeated resize loop. Avoid measuring a height written by the same effect as a width change. Include an unusually tall card that sends multiple results to the opposite side. Check page controls below the deepest card. Keep equal-height row examples in the profile and calendar plans intact when synchronizing specifications. The new placement rule covers unequal heights.

Extend the permanent History album component stories first, then the integrated Pages / History cases. Compare the same fixture and widths against B before removing the temporary file. Reverting the album placement and its local styles restores ordinary grid flow without a data migration.
