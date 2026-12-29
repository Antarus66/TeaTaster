# Design

## Context

See [the proposal](proposal.md) and [column selection scenarios](specs/infusion-selection/spec.md). In the tasting feature, `AssignmentDialog` passes the unassigned aromas to `AssignInfusions` alongside the **complete** pick map. On resume this map can include hidden assignments. The editor already derives retained rows, range occupancy and completeness, and keeps edits local. Its five column headers currently show plain numbers.

## Goals / Non-Goals

**Goals.** Give the shared design system responsibility for one accessible header control. Keep the definition of an editable aroma, membership changes and confirmation in tasting. Reuse the existing single-cell and row removal behavior.

**Non-goals.** Leave the trigger, tracking mode outside the dialog, five-column paging, current infusion, stored draft, intensity model, API and wheel unchanged. No additional confirmation step or dependency is needed.

## Selected design

The user approved **B2 · Checkbox with instructions**, revision 2, originally `pages-prototypes-infusion-column--b-2`. Open the [permanent example](http://127.0.0.1:6024/?path=/story/pages-live-tasting-assign-infusions--column-selection&globals=locale:ua). The [desktop reference](evidence/desktop.png) and [phone reference](evidence/phone.png) show six retained rows, all assigned to 1, only Jasmine assigned to 2, and 3–5 empty. The pale tint identifies the focused target.

Keep the range buttons next to the desktop title and centered below it on phones. Show one muted instruction between that group and the table while rows exist. Preserve the separate footer hint for incomplete assignments. Use these localized strings in the shared locale resources.

| Locale | Instruction |
| --- | --- |
| English | Select an infusion number to assign all aromas in the table. |
| Ukrainian | Натисніть номер проливу, щоб вибрати всі аромати в таблиці. |
| Czech | Kliknutím na číslo nálevu vyberete všechny vjemy v tabulce. |

Center each number over an 18 px square checkbox in a sticky 48 px header. Keep the entire label at least 44 × 44 CSS pixels. Align the five columns with their cells and leave the removal column independent. Retain the stacked name and swatch on narrow phones. Let the instruction wrap and scroll the row area internally with enough scroll padding for the taller header.

## Decisions

1. **Readability.** Introduce a controlled `InfusionColumnCheckbox` molecule under `frontend/src/design-system/molecules/brewing/`. Its proposed props are `number: number`, `state: 'none' | 'mixed' | 'all'`, a localized `label: string` and `onChange: (number: number, checked: boolean) => void`. A single state prevents conflicting checked and mixed flags. Compose the shared Checkbox in a label. Set the native indeterminate property from the state and expose the infusion, selection count and intended action. Verify the three states, target size, visible focus, pointer, touch, Space and Enter in isolation before integrating.
2. **Predictability.** Use one activation path. Let the label forward activation and Space use native behavior. Handle Enter once on the checkbox, ignoring key repeats. Avoid a second click handler on the table header. Emit a request to fill unless the current state is all. The checked state always follows the parent. Keep the same focusable node for a given infusion during edits.
3. **Cohesion.** Derive each header from the retained rows in the existing assignment summary and the displayed absolute infusion number. Zero matches means none, every row means all, otherwise mixed. Skip the controls for zero rows. Independent header state would drift after a cell change, removal or range switch. Use the same row identities across locale reordering and scrolling.
4. **Coupling.** Update a copy of the complete staged `Draft['picks']` once per activation, touching only retained row IDs. Add missing numbers in ascending order or remove only the target number. Keep empty arrays for unassigned rows and deleted keys absent. Iterating every draft key would modify hidden picks. Replaying a series of cell clicks could lose batched updates. Reuse the current range dots, validation, guarded confirmation through `withPicks`, stale-revision handling and dismissal. Only confirmation writes to the draft.

**TypeScript review.** Keep state and callback contracts explicit. Derive row IDs from the typed aroma list. Limit DOM effects to synchronizing the native checkbox and handling focus. Avoid casts, assertions of non-null refs and persistence effects. The shared molecule has no draft dependency.

## Risks / Trade-offs

- A second activation of a checked header clears several cells → expose the clear action in the localized label and tooltip, preserve rows and keep Cancel available.
- Additional header checkboxes change broad test counts → scope existing cell counts to the table body and assert the five header controls independently, especially the single-row resume journey.
- A short viewport can hide focused cells → test a scrolled table, the last column in 16–20, long translated text, all actions and the empty state at 320 × 568.

## Handoff and verification

Source checkout `/Users/Andrii/Code/Pet/tea-taster`, branch `main`, base `e08f7720d8d1c0e8c05e08b02a5944ef6ab7a602`. The uncommitted review used only `frontend/stories/InfusionColumnPrototype/` with `InfusionColumnPrototype.stories.tsx`, `ColumnAction.tsx` and `column.module.css`. The study opened the first-enable dialog directly over the in-memory LiveFixture. The [verification record](tasks.md#integrated-verification) covers hidden assignments, rollback and persistence in the real tracking flow.

After visual, accessibility and gateway checks, the permanent Column Selection story replaced B2. The approved desktop and phone images remain with this change.

## Migration plan

Ship with the frontend. Reverting the control, its feature integration and copy restores plain headers. Confirmed edits use the existing pick representation and need no conversion.
