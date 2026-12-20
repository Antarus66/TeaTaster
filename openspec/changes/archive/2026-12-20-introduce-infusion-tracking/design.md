# Design

## Context

The page currently deduplicates all leaf clicks and displays a snackbar. Selection chips use one key per aroma. The viewport spec requires the selection tray to stay reachable. See the [proposal](proposal.md) and [behavior contract](specs/infusion-selection/spec.md).

## Goals / Non-Goals

**Goals**

Represent repeated occurrences with one consistent source of assignment data.

**Non-Goals**

Brewing parameter entry belongs to Save.

## Decisions

1. Extend the draft with trackingEnabled, currentNumber and a map from selected leaf IDs to unique number sets serialized as arrays. An empty set denotes an unassigned pick. Disabled mode shows distinct map keys. Enabling prompts only for empty sets and restores all prior values. Explicit removal deletes that key and its hidden assignments. A last tracked removal deletes the pick.

2. Derive numbered groups in ascending order, with locale-aware alphabetical sorting using the active language and a stable ID tie-break. Key chips by number and ID. Show number in the group and chip context. Apply the same toggle reducer to wheel and chip actions. Avoid independent lists that could diverge.

3. Use a staged, keyboard-operable matrix with 20 numbered columns, sticky row labels and internal scrolling. Confirm assignments together. Cancel initial assignment returns to disabled mode. Cancel later edits preserves the prior map. Require an assignment for each retained tracked aroma and support explicit removal.

## Risks / Trade-offs

Controls can push the wheel beyond the viewport → resize the chart within remaining space and scroll the tray and matrix internally. Invalid typed numbers → commit only integers in range.

## Migration Plan

Upgrade existing flat selected IDs to disabled entries with empty arrays. Keep the prior draft readable through a schema migration and test the transition after reload.
