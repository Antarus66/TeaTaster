# Proposal

## Why

Repeated “Choose an infusion” labels and a red footer make a routine assignment look like a list of errors. The full-width range bar also takes space away from the aromas.

## What Changes

- Adopt **B · Beside the title**, revision 1 (`pages-prototypes-infusion-navigation--b`). Keep all four ranges directly selectable beside the title on desktop and centered beneath it on phones. Only the active range gets a pale green background. Keep occupancy dots and generous touch targets.
- Remove visible instructions from individual rows. Keep missing assignments identifiable to screen readers.
- While assignments are incomplete, show one localized footer hint in the same muted color as the draft notice. Keep Confirm disabled until every remaining aroma has a selection across the 20 infusions.
- Preserve the five-column table, square checkboxes, trash actions, staged selections and existing confirmation and dismissal behavior.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `infusion-selection` — Refine range navigation and incomplete assignment guidance in the Matrix editor.

## Impact

This is a frontend presentation change. It reuses the shared range control and text styles, updates the production dialog, permanent Storybook examples and tests, and requires visual comparison with the approved [references](design.md#approved-reference). Draft storage, backend APIs and localization keys stay unchanged.

**Parallel implementation.** No external prerequisite is known. This change owns range presentation in `frontend/design-system/components.module.css`, its entry in `Components.md`, `frontend/components/AssignInfusions.tsx` and its CSS module, plus corresponding assignment stories and assertions. The shared control can be developed against the existing props. Integrate it before layout work.

- `compact-tasting-details` owns entry points in `Tracking.tsx`. This change owns the open dialog. Serialize edits to the Matrix editor requirement, live story launch steps and overlapping tracking tests. Reconcile against the latest merged spec before archive so neither change restores a removed trigger or loses paging and validation scenarios.
- `extract-scroll-panel-and-ink-landscapes` owns workspace decoration and its fixtures. That work can proceed independently. Coordinate shared documentation and review any full-workspace visual differences together.
