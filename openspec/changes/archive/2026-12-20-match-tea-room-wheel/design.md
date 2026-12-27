# Design

## Context

See the [proposal](proposal.md) and [behavior contract](specs/aroma-tasting-layout/spec.md). AromaCircle limits sunburst-chart to two levels. Its depth-based rings hide nested leaves. The page already owns picks and observes the available square. AromaListItem translates each Aroma and obtains color through its parent.

## Goals / Non-Goals

Keep geometry independent of translation and selection. Preserve category navigation and the page’s existing layout contract. Avoid a separate selection store, database work or a framework upgrade.

## Decisions

### Project the tree into print coordinates

Render a React SVG with D3 arcs. Increasing maxLevels would still put deeper leaves at different radii. A photograph with hotspots would bake in the Ukrainian text and perspective.

Walk the outer tree depth first in sibling order. Allocate 360° divided by leaf count per choice, currently 3°, starting clockwise from north. Record each ancestor’s first and last slot for its caption and separator. Preserve original leaf objects. Use these reference checkpoints and approximate print colors, tuning against the card ([reference withdrawn](../../../../docs/ip-audit.md#wheel-provenance)).

| Family | Start angle | Fill |
| --- | ---: | --- |
| berries | 0° | #c6a5af |
| fruits | 24° | #de9982 |
| vegetables | 69° | #e9d99e |
| nuts/seeds | 93° | #cf9f81 |
| spices | 117° | #dfb661 |
| alco | 144° | #bd665d |
| flowers | 153° | #d8c8bd |
| plant | 180° | #b3caae |
| tree | 219° | #dab794 |
| air | 252° | #afd2d0 |
| sea | 267° | #91b9cd |
| oxide | 276° | #cdb783 |
| chemical | 291° | #deb75f |
| sweets | 306° | #e1aa87 |

Use the palette as family color data for the current wheel and chips. Preserve supplied colors for any future pinned versions. Review Ukrainian captions against the card, including «Рослинні / похідні» and «Трав’янисті», retaining existing keys.

Use radius 1000 with a margin for extended family rules. Place the framed teapot and TEA ROOM lettering inside radius 100, character spokes at 130–325 with blush on the left, broken concentric rules and tangential taste labels at 370–450, family captions at 450–530, tracked subgroup captions at 530–665 and leaf text at 665–925. Inset the rim at 980. Flip left-side leaf text for reading. Fit all three font weights in advance with a condensed Cyrillic-capable sans, using fixed anchors and no truncation.

### Give inner choices their own identities

Add two named branches with explicit ring metadata to the local wheel data. Exclude both from outer slot counts. Use distinct translation keys and leaf IDs so «Солодкий» and the fruit subgroup «Солодкі» remain independent. Keep both locales in the existing aroma namespace. Use this clockwise transcription, verifying spelling against the card.

- Taste and texture, starting at north every 36° — Солодкий, Терпкий, Солоний, В’язкий, Гіркий, Маслянистий, Кислий, Оксамитовий, Умамі, Шорсткий.
- Character, starting 15° east of north every 30° — Безжиттєвий, Плоский, Посередній, Пустий, Сухий, Насичений, Живий, Яскравий, Характерний, Наповнений, Свіжий, Витончений.

Keep the metadata through RawAromaTree and AromaTree. Treat ring membership as wheel data when integrating the planned versioned catalog. Older trees without inner branches must never acquire invented picks.

### Derive emphasis from page state

Pass picked IDs from new-degustation to the wheel. Route each transparent wedge and its label through the same pick handler. Use 500 for idle choices. On hover use 800, the existing translucent gold fill and a 3-unit brown border. Selected choices retain gold with 900 weight, reinforced glyphs and the same 3-unit border whether hovered or not. Suppress native blue outlines and tap highlights within the wheel while providing a visible keyboard focus cue. Preserve keyboard activation and pressed state. A second click toggles the pick off. Chip removal also clears that pick. Local DOM toggles would drift after removal or translation.

Keep focus separate from picks. Family and subgroup captions magnify the corresponding sector within the chart area. Provide an accessible return to overview via the emblem or a visible reset in focus mode. Offer bounded zoom and pan for small inner targets. Keep the existing ResizeObserver and reserve space for the header and wrapping chip rows to the right of the circle. Center the wheel in the viewport independently of selections. Size the SVG to the viewport height minus twice the header height, limited by available width. Group tracking and save controls above the chip rows. Align the chip group with its vertical midpoint and scroll overflowing rows internally. Below 600 CSS pixels in portrait, wrap the chips below the circle to preserve touch target size.

### Keep paper separate from interaction

Use a page-scoped ivory base near #eeeae0 with local fine grain, faint edge discoloration, broken amber cup rings and small irregular drops concentrated at the margins. Let paper show through translucent inks. Keep decorative layers pointer-transparent and stationary during zoom. A full-page photo would reproduce the countertop and distort the wheel.

## Risks / Trade-offs

- Dense labels → compare rectified reference landmarks and both locales at full size and in focus, including all-bold text and long translated names.
- Pending catalog and history changes → keep membership and colors in data and pass selected IDs explicitly. Coordinate import of the two branches with those changes when applied.
- Small touch targets → test zoom, reset and adjacent taps on a narrow viewport.

## Migration Plan

Ship data, locale additions, renderer and lockfile together. Remove sunburst-chart after checking imports. Revert that set together for rollback. Current picks live only in page memory.
