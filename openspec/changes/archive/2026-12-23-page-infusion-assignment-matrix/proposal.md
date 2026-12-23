# Proposal

## Why

Assign infusions currently shows 20 columns at once. The repeated unchecked boxes make it hard to compare nearby infusions, the pointer gives no hint that a box is clickable, and a large × competes with each aroma name.

## What Changes

- Adopt the selected [A · Five at a time, revision 1](http://127.0.0.1:6024/?path=/story/pages-prototypes-assign-infusions--a) (`pages-prototypes-assign-infusions--a`). Show five columns and four range buttons for 1–5, 6–10, 11–15 and 16–20. Mark ranges containing assignments.
- Pair localized aroma names with their wheel colors. Stack the label above its five cells on narrow phones. Keep the range buttons, column numbers and footer accessible while rows scroll.
- Keep standard square checkboxes. Show a hand cursor and a subtle hover tint across each clickable cell. Allow multiple assignments in every row and column.
- Move row removal to a quiet 16 px trash icon at the end of the row with a 44 × 44 px target. Explain that it removes that aroma across all infusions. Keep edits tentative until Confirm, including removals and assignments outside the visible range.
- Verify shared controls and the integrated dialog in permanent Storybook stories in English and Ukrainian on desktop and phone. Compare with the [approved references](design.md#approved-reference) and run the design and browser checks before retiring the prototype.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `infusion-selection` — refine the Matrix editor requirement for range navigation, checkbox interaction, whole-aroma removal and responsive editing.

## Impact

Start with reusable controls in `frontend/design-system/`, then update the dialog in `frontend/components/Tracking.tsx`, its styling, translations and tests. The change leaves selection tray actions, brewing, the active infusion, saved draft format, backend and dependencies unchanged.
