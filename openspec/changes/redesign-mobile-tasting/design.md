# Adapt live tasting to the phone boards

## Context

Today the small-screen switch is below the wheel. The Save component owns option loading, inline creation, native validation, pending state and the submission path. Tracking owns a staged assignment matrix. Duplicating these controllers for phones could issue duplicate writes.

Reference in *Tea Taster · Tasting workspace and history (1).html* — boards 12 and 13, Phone tasting · English and Ukrainian, plus board 1 as the desktop constraint. See [the proposal](proposal.md) for scope and sequencing.

## Goals / Non-Goals

- **Goal** — Keep a single draft, form, wheel and pending request across layout changes.
- **Outside this change** — Changing the desktop stepper, automatically enabling tracking, saving empty numbers or changing draft recovery rules.

## Decisions

### 1. Allocate the viewport

Use one grid with shared elements. At 390 × 844 reserve a 48 px header, 10 px top and 12 px bottom padding, 16 px horizontal padding and 10 px vertical gaps. Place a 44 px Details summary with a selection or tea name and chevron above the 358 px wheel. Place the shortcut row, scrollable tray and a 44 px Save action with brief local notice below. At smaller sizes prioritize reachable controls and allow the square to shrink using the visible viewport. A fixed overlay would cover the last chip.

Expanding Details opens the existing editor in the available control space, retains zoom and scrolls the focused field into view. Preserve existing per-draft disclosure state and landscape behavior. Keep the desktop footer in its left panel. Use a stable form ID and a single associated submit control placed in the active layout slot.

### 2. Separate selection from assignment

Maintain a bounded numbered shortcut window with the current number visible, showing 1, 2, 3 and + for the example. Choose a number or use + to advance by one up to 20 without adding records. Use a named infusion control to reveal the full stepper and tracking toggle. Keep Edit infusions accessible for the existing matrix. With tracking off, expose the toggle and unique picks without shortcuts.

Use the selection change’s temporary group model and a set of expanded inactive numbers owned by the phone controller. Pass it to the tray. Expand the active group and initially collapse others, with aria-expanded on headings. Expanding a noncurrent group does not change brewing context. Reserve room for long labels or wrap the action row.

### 3. Route invalid submissions back to Details

Have the single Save controller report invalid fields, unavailable tea, invalid group and pending state. Handle native invalid events even for collapsed fields, expand Details before focusing, then select the invalid group and scroll the control into view. A hidden required field cannot reliably receive native focus. Keep disabled states for no picks and in-flight writes, preserve exact pending payload on retry, and keep guests on the existing sign-in path.

## Risks / Trade-offs

- **Multiple submission triggers** — Exercise Enter, touch, rotation and uncertain delivery against one form and count requests.
- **Keyboard obscures controls** — Check the visual viewport resize handler and distinguish simulated height tests from device checks.

## Migration Plan

Start with layout and navigation state tests. Consume the group contract once available and integrate the live route independently of tray rendering. Verify together before removal of legacy styles. Roll back responsive composition while keeping draft data and save receipts unchanged.
