# Complete empty and crowded infusion states

## Context

models/groups.ts derives numbers from actual assignments, and Metadata.numbers and submission derive saved groups separately. The empty board depicts an emphasized current group before any pick. An empty recorded group would violate the save contract.

Reference in *Tea Taster · Tasting workspace and history (1).html* — boards 1, 10 and 16 for Tasting workspace, empty and crowded states. See [the proposal](proposal.md) for scope and sequencing.

## Goals / Non-Goals

- **Goal** — Provide a visual prompt for the active number and bounded navigation through a long list.
- **Outside this change** — Persisting empty infusions, recording measurements without picks, changing the default tracking mode or imposing a desktop disclosure pattern.

## Decisions

### 1. Project a temporary item

Keep the existing recorded-group computation and add a view projection with number, items, current and temporary state. Insert one temporary row in numeric order when tracking is enabled and no saved picks match the current number. Remove it when switching to another number, assigning a pick or disabling tracking. Never call edit just to display guidance. A synthetic assignment in draft.picks would invalidate draft recovery and save data.

Expose the projection at task 1.3 to the phone change. Accept optional controlled expanded numbers and a toggle event in the tray. Default to showing all recorded groups on desktop. The phone owner controls the expansion policy. Always key removal by number and flavor ID and retain language-aware ordering.

### 2. Bound scrolling locally

Keep the desktop tracking controls above a separator and an independently scrolling tray, using 10 px group spacing and inner padding, 8 px group radius, 6 px chip gaps and celadon only for the current number. Scroll the new current heading into the tray viewport when the number changes. Avoid resetting scroll on each pick or language change. Provide a visible current marker, count and “Tap a flavor on the wheel to add it here.” in the empty state. The board shows a colored Save even without picks. Preserve disabled submission until there is at least one choice.

Use six groups with counts 4, 6, 8, 6, 4, 3 and number 3 active. Include repeated values, long translated labels, all rings and a separate stress case up to number 20. The example order yields to the existing localized alphabetical contract.

## Risks / Trade-offs

- **Focus is lost on removal** — Move focus to a nearby removal action or group heading if the initiating chip disappears.
- **Temporary rows pollute counts** — Assert unchanged drafts and submission keys for empty jumps, reassignment and toggling.

## Migration Plan

Publish the pure projection and disclosure inputs first. Connect AromaList independently from mobile route controls, then verify dense interactions. Revert the presentation layer without changing stored drafts.
