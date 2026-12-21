# Design

## Context

See proposal.md for the approved Revision 2 scope. Result currently renders the same readings in a BrewingSummary and in each review card. The review model already filters absent values and retains original group numbers. AromaCircle owns both live picking and family magnification. Header links to a standalone Trash page, while collection fetches archived teas on expansion.

## Goals / Non-Goals

Keep presentation shared across private and public review and keep list state in the owning screen. Preserve stored measurements, wheel versions, editing, authentication, existing deletion safeguards and the full filter editor. No backend migration, new archive permissions or redesign of live entry forms.

## Decisions

1. **Build the shared controls first.** Extend Icon and IconButton in the design system with named Lucide imports (Menu, X, History, Leaf, Funnel, Pencil, Trash2, ArchiveRestore). Use centered 20 px SVGs with rounded 1.75 strokes, current color, transparent resting faces and tokenized hover, focus and disabled states. Keep the 44 px target independent of glyph size. Use localized names, contextual row names and the shared tooltip on hover and focus. Decorative icons inside labeled links stay hidden from assistive technology. This avoids separate vendor styling and inconsistent text glyph baselines. Preserve existing small chip controls.
2. **Compose list and drawer primitives.** Use the shared overlay and focus management for the left navigation and a reusable right drawer. Keep route data, editor state and mutations outside these primitives. The left drawer has a leading X beside the Tea Taster home link, then History and Leaf icons beside the two destinations, with a rounded tinted current row. The right drawer fits up to 380 px, fills narrower screens and scrolls independently. Place its X opposite the title. Use the same raised circular bin on both lists. Reserve bottom space including the phone safe area so no last-row action is hidden.
3. **Keep the lists mounted.** The funnel controls the existing staged HistoryFilters editor. Keep the history cards and primary actions. Use ruled tea rows, a name above muted type and optional producer, with trailing pencil and bin. Retain the full inline editor. Reuse the current trash requests and confirmation inside history and the owner-scoped archive query inside My teas. Use a shared RestoreButton at the end of each drawer row and keep focus inside the drawer when a row disappears. PATCH the existing tea with archive set to false to clear archived_at. Omitting archive leaves the status unchanged. Refresh the affected list after successful mutations. Keep failed items visible with localized errors and retry. Clear owner-specific data on account changes. As a compatibility default, an authenticated direct visit to /trash opens the history drawer. Closing returns to history. This preserves bookmarks without maintaining a second trash layout.
4. **Render readings once.** Use projectReview to resolve choices and units and selectReview for pressed state and highlights. Keep all recorded groups visible. The compact All infusions row is a reset control. Each numbered row uses a regular-weight heading, wrapping chips and an optional muted line of values in temperature, volume, weight, duration order. Use the same middle-dot formatting for untracked readings beneath selections. Omit empty markup. Preserve accessible measurement labels. On phones, keep measurements with selections below the fitted wheel even when Details is collapsed. Reuse Result for public review without adding private requests or controls.
5. **Remove wheel transforms at their source.** Delete magnification, family activation, pan, reset, related keyboard bindings, gesture interception, obsolete hints and controls from AromaCircle. Hiding buttons alone leaves family activation reachable. Keep responsive sizing, leaf hints, keyboard selection, focus indication and read-only highlights. The prototype's inert wrapper would disable live selection and must stay confined to the fixture.

## Risks / Trade-offs

- Dense labels on small wheels → retain native browser zoom, localized hints and keyboard access. Check small phones and 200% browser zoom.
- Identical bin glyphs have different effects → distinguish row actions from drawer triggers by placement, names, tooltips and visible archive guidance. Opening a drawer never mutates data.
- Modal confirmation over a drawer → dismiss the top layer first and restore focus within the drawer before returning to the list.
- Temporary stories omit workflows → use permanent production stories and real browser journeys to verify owner actions, draft continuity and public isolation.

## Migration Plan

Introduce and test the shared components before integrating screens. Ship the new entry points together with removal of the old menu link and footer. Review visual differences against Revision 2 and preserve intentional changes only. Retire the temporary fixtures after permanent coverage passes. Roll back by reverting the frontend change and dependency lockfile together. No stored records require conversion.
