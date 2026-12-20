# Complete history cards and no-match recovery

## Context

The timeline already supplies distinct versioned choices per record and displays a localized date. The member heading uses the long action at all sizes, the phone card keeps desktop typography and the no-match branch is a paragraph.

Reference in *Tea Taster · Tasting workspace and history (1).html* — boards 2, 14, 17 and 19 covering desktop and phone history, zero results and same-tea comparison. See [the proposal](proposal.md) for scope and sequencing.

## Goals / Non-Goals

- **Goal** — Use a compact member heading and history results view with explicit status and recovery actions, without repeating the query controller.
- **Outside this change** — Changing matching, introducing another detail fetch per record, altering ordering or duplicating the review layout in history.

## Decisions

### 1. Separate the heading and result area

Consume MemberHeading and HistoryResults extracted by the migration. The controller supplies results, pending, failure, active-filter state, clear and draft-aware start callbacks. Render loading and failure explicitly before interpreting total zero. With zero and active criteria, keep the bar and center a 22 px heading, muted explanation and Clear all plus Start a degustation with 64 px vertical space on desktop. With zero and no criteria, keep the existing empty history experience. Reuse the heading start handler to preserve draft replacement safeguards.

Use the 880 px desktop column with 28 px top inset, 28 px heading, 19 px linked title and 14 × 18 px card padding. At 390 px use the compact 24 px title, short Start, conditional Resume, 17 px link and 12 px date with 12 × 14 px padding. Keep titles and actions wrappable, with localized accessible names.

### 2. Keep identity in the data

Use the returned choices directly, with distinct IDs, resolved colors and both localized names. A list keyed by translated label would conflate different picks. The compact history variant is 22 px high with 11.5 px text and 6 px gaps for short labels. Use stable local date formatting shared with review. Reference fixture Spring Mist has Lemon in 1 and 3, 16 occurrences and 15 distinct choices across three groups. Assert the linked review includes both occurrences and a clock through seconds. No clock or removal control belongs on the card.

## Risks / Trade-offs

- **A pending request resembles zero results** — Use separate request and data states and test transitions with delayed responses.
- **Duplicate action labels make tests ambiguous** — Scope tests to heading, applied bar and no-results region.

## Migration Plan

Start with fixtures and independent rendering tests. Integrate the new member heading and results modules alongside the filter change. Compare the linked review after both views are available. Roll back the two modules together, leaving Timeline query behavior intact.
