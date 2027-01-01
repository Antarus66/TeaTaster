# Proposal

## Why

Two ceremonies with the same tea and aroma labels can have very different profiles. Members should recognize each ceremony by its original wheel and open the saved tasting from anywhere on the card.

## What Changes

- Adopt **B · Square album** with the requested revision 2. Show two cards across an 880 px results area and one on phones. Place the date and optional rating above the underlined tea and its details. Float the square at the top right of the body. Let aromas wrap beside it and continue across the full width underneath. Keep the wheel and infusion summary below both. See the [selected views](design.md#selected-design).
- Draw each ceremony’s saved wheel and overhead Taste profile. One Lemon chip can represent several observations at different strengths. Keep each occurrence in the drawing, including on retired editions.
- Make the entire card one native link to the saved tasting. Keep the profile passive. Infusion inspection belongs on the tasting page. Remove the preview popup.
- Supply compact drawing data with the private timeline. Render a page without separate wheel or detail requests, sample data or a dependency on the current catalog. Preserve existing dates, filters, ordering, paging, draft actions and trash.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tasting-history` — Replace the short rows with album cards, historical profiles, wrapping chips and a single navigation action per card.
- `api-resources` — Extend both representations of the owner timeline with page-scoped drawing data and each ceremony’s original observations.

## Impact

- **Tastings** owns `backend/tea/features/tastings/` queries, history serializers, view schema and tests for `GET /api/v2/tastings/` (`v2_timeline`). Reuse the wheels feature’s published snapshot readers. Preserve the existing session controls, URLs, save, detail, trash, sharing, public responses and database schema.
- **History** owns `frontend/src/features/history/` types, timeline mapping, cards and navigation. The design system owns a passive square preview and the shared profile drawing. Reuse shared wheel and profile models, tokens and localized labels. No new dependency or release flag is planned.
- Regenerate the API types and validators together. Verify the plain reader and negotiated history service with strict real requests through `npm run api:verify`. Require permanent component and page stories, comparison to B, frontend design verification and gateway journeys.

**Parallel implementation.** No external change is a functional prerequisite. The timeline and shared renderer can proceed independently against the [display contract](design.md#display-contract). Integrate history after both pass. [add-tasting-history-calendar](../2027-01-01-add-tasting-history-calendar/proposal.md) owns the surrounding frame, calendar and day selection. This change owns the cards inside the results column. Serialize edits to the shared home requirement, timeline consumers, stories, journeys and reference boards. Preserve both decisions when combining them.

Serialize the generated pair, API cases and overlapping query edits with `normalize-collection-memberships`, `deduplicate-sensory-descriptors` and `manage-named-wheels`. Those changes own publication and vocabulary semantics. Consume the integrated wheel registry from `consolidate-wheel-frontend-architecture` and `unify-wheel-editions`. Coordinate shared projection edits with `add-sea-of-mist-profiles` and `trace-consecutive-aromas-in-3d`, which own their artwork. This change adds the history consumer only.
