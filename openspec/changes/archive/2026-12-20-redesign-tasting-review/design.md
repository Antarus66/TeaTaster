# Redesign saved tasting review

## Context

Result already defaults to All and uses zero for the combined view. Its filtered list hides the other groups, and ReviewWheel measures width against an 82vh cap. Private actions live above the result. The public route refreshes on focus and pageshow. Both payloads include the original groups and wheel.

Reference in *Tea Taster · Tasting workspace and history (1).html* — boards 4 and 8 (Review · one infusion on the wheel and Review · all infusions at once) and board 19 (Card and detail · same tea). See [the proposal](proposal.md) for scope and sequencing.

## Goals / Non-Goals

- **Goal** — Use one read-only view model and one mounted wheel per review, with optional owner tools supplied by the private route.
- **Outside this change** — New API calls, regenerated historical wheels, edits to selections and full timestamps on history cards.

## Decisions

### 1. Project all groups once

Build a leaf map from the validated saved hierarchy, sorted recorded groups, distinct choices by ID and an index of the group numbers for each ID. Retain all groups when filtering. Derive only highlights and the brewing subset from the selected number. Joining display strings loses color and merges equal labels. Use each saved label, resolved color and 12 px read-only chip. For repeats, use localized wording from the number list, including “Lemon is in both” for two of two and explicit numbers when sparse. Show zero repeat notes when every choice is unique.

Keep zero as All for tracked results. Untracked data has a single unnumbered summary. Use the existing units in temperature, water, tea and duration order. Omit missing fields and display “No measurements recorded.” for empty sections and “No measurements” on cards. Retain the localized unavailable-wheel message and retry for invalid versions, without substituting the current catalog.

### 2. Compose the desktop workspace

Use the three-region template with 6 px vertical and 14 px outer horizontal padding, 16 px gaps and 14 px panel padding. Measure the smaller dimension using useSquare. The left panel uses a 26 px name, optional tea facts, local timestamp with seconds, five-position rating when rated, wrapping notes and a ruled brewing section. The center retains zoom and pan with the zoom action inset at bottom right. The right panel presents Infusions, “Choose what the wheel shows.” and a 10 px spaced stack of full-width pressed buttons with counts, chips and summaries. A numbered press highlights one card in celadon. Separate toggle buttons at the top would detach the action from the data.

Use the combined example Lemon/Rose and Lemon/Fresh, with 85 °C, 150 ml, 4 g, 30 s on the first and no measurements on the second. Board 19 demonstrates aggregation only. Use its same-tea data inside the review layout, without adding a permanent comparison page.

### 3. Preserve the route boundary

The private route supplies an action footer in the scrollable details panel. Keep Taste again conditional, metadata correction inline, sharing explicit and Trash separate. Retain the selected group on cancel or successful PATCH, and submit all original group keys when correcting. The public route supplies only the language header and public data. Revalidation retains the selection if still present and drops the result on unavailability. Never mount account or draft providers there.

There is no phone review board. Use a collapsible summary above the fitted wheel and cards below on phones, with side-by-side regions in short landscape. Avoid remounting the wheel across breakpoints. This adaptation keeps the same controls reachable without reducing three columns to unreadable widths.

## Risks / Trade-offs

- **A late response exposes a stale result** — Retain the public request sequence guard and route key. Test trash and restoration on refocus.
- **Long cards overwhelm the wheel** — Scroll panels independently, wrap chips and keep keyboard focus on the initiating card.

## Migration Plan

Develop the projection against existing fixture shapes in parallel. After the route handoff, connect private and public views together and replace string-based review assertions with scoped card assertions. Revert the shared view and both route compositions together if needed, with no stored data conversion.
