# Redesign the history filter editor

## Context

Timeline currently holds key, value and popover anchor alongside the applied query. The server already accepts name, producer, type, aroma, start, end, rating, zone and page. Existing browser/filters.js selects a criterion before filling one field.

Reference in *Tea Taster · Tasting workspace and history (1).html* — boards 11, 14 and 15, with the applied bar on boards 2 and 17. See [the proposal](proposal.md) for scope and sequencing.

## Goals / Non-Goals

- **Goal** — Allow multiple tentative values while the displayed results always correspond to one stable applied query.
- **Outside this change** — Changing the search API, persistence across reloads, search-as-you-type or synthesizing filter choices from the visible cards.

## Decisions

### 1. Separate draft and applied filters

Keep query and page in the shared Timeline controller. HistoryFilters receives values, options and a single apply callback. Snapshot values when opening. Clear resets tentative values, Apply trims text and drops blanks, validates dates, commits once, resets to page one and closes. Escape, Close, backdrop or toggling Filters discards tentative edits. Clear all and individual removals act immediately on the bar. This distinction prevents a dismissed sheet from changing the search. If the bar is used while the inline panel is open, close it on an immediate removal so stale edits cannot restore a removed value.

Use stable option IDs, exact rating, local calendar input values and the existing viewer zone. Keep retired aromas in the supplied options. Associate reversed dates with a visible localized error. Preserve the active-request guard against outdated responses.

### 2. One controlled form in two surfaces

On desktop place a panel directly under the one-line bar with 16 px padding, 12 px gaps, four equal columns and 12 px space below. Arrange name, producer, type, aroma then dates and rating. Place Apply and Clear below the grid. Reflow at intermediate widths. At phone widths use a modal sheet with 14 px top corners and 16 px padding, heading, named close, full-width rows and two paired rows. Use 40 px action faces, Apply taking remaining width. Share the fields and keep draft values above either surface. Separate forms with independent state would lose edits on rotation.

Keep the one-line applied labels horizontally scrollable. The one-filter phone example omits Clear all. Retain the existing reachable end actions whenever filters are active to satisfy the history contract. The sheet traps focus and restores it on dismissal. The desktop panel remains nonmodal.

## Risks / Trade-offs

- **Date shifts at midnight** — Pass calendar strings unchanged and use the existing time-zone-aware query. Test across UTC date boundaries.
- **Stale results after rapid changes** — Commit once per Apply and ignore responses for superseded queries.

## Migration Plan

Build the query transition tests independently. Integrate the extracted filter module, then update the shared browser helper to address fields by accessible names. Keep the results composition separate. Revert the editor and helper together if required.
