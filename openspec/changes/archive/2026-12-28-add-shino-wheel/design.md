# Design

## Context

The user chose Painted 10 · Shino for the Full wheel and 05 · Painted petals for both projections. This record follows the implementation. The stock Shino and Glazed Cup publications share 136 aroma identities. Their artwork and measurement layouts belong to their respective editions.

## Goals / Non-Goals

Preserve the chosen wheel throughout a tasting and its owner review. Keep existing Glazed Cup publications, the default selection, Tea Room restrictions, premium decisions and other prototype designs intact. No new public metadata or monetization behavior is introduced.

## Decisions

- **Publication.** The wheels feature seeds the Shino hierarchy from `backend/tea/seed/shino.json`. It locks the catalog head and eligible aroma records in one transaction. If an aroma is unavailable, the seed returns without recreating it. Existing administrator authorization and availability controls apply.
- **Rendering.** The design system's AromaCircle owns the Shino disk. The selection pane hosts the list through ShelfScope. Moving labels into the list keeps phone text readable. The detailed layout supplies stable angles to the projections at every width.
- **Shared behavior.** ProfileScene and the gallery preview use the same Painted Petals surface. The typed ProfileSurface callback may provide a point painter. Projection owns measurement, hit testing, camera and focus. The brush only draws. This keeps calculation predictable and prevents stories from becoming application dependencies.
- **Loading.** The renderer samples an unpainted area of the existing artwork once per page. It can draw the pigments before decoding completes. An effect ignores late completion after unmount.
- **Contracts.** The existing current and pinned wheel services return published trees. The client recognizes the free Shino style and validates the publication before use. The strict wheel scenarios check the current alternatives and the pinned Shino response, including the hierarchy and reused identities.

## Risks / Trade-offs

Compact group widths differ from the detailed rim. Using compact midpoints would shift measurements. Tests compare all 136 positions with the detailed drawing. The brush and crackle must remain decorative, with labels and selection independent of the texture.

## Migration Plan

Migration `0020_shino` publishes Shino for eligible existing catalogs. The empty `0021_merge_shino_terms` joins it with the independent terms migration. Fresh installations run the seed command. An administrator can withdraw Shino from new choices while preserving saved publications. The upgrade probe checks populated data and read-only rollback.
