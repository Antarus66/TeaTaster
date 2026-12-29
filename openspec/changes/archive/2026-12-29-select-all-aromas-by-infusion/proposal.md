# Assign every aroma in the table to one infusion

## Why

When a taster turns on Track infusions after choosing several aromas, assigning them all to the same infusion takes one click per row. A single action in the numbered header would also reach rows below the fold.

## What Changes

- Adopt **B2 · Checkbox with instructions**, revision 2, originally `pages-prototypes-infusion-column--b-2`. Open the [permanent example](http://127.0.0.1:6024/?path=/story/pages-live-tasting-assign-infusions--column-selection&globals=locale:ua). Show one localized instruction above the five numbered checkboxes. See the approved [desktop](evidence/desktop.png) and [phone](evidence/phone.png) views.
- Let the taster press either the number or its checkbox. An empty or partly selected column selects every remaining row. A fully checked column clears only that column. Individual cells remain editable.
- Preserve other infusions, previously assigned aromas hidden on resume, and intentional row removals. Keep all changes tentative until Confirm. Retain the current Cancel, Escape and backdrop behavior.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `infusion-selection` gains accessible, three-state column selection in the existing assignment matrix when enabling or resuming tracking.

## Impact

**Owner.** The tasting feature owns staged assignments in `frontend/src/features/tasting/components/AssignInfusions/`. Extend the design system with a controlled numbered checkbox first. Reuse its native Checkbox, theme and tokens. Add localized copy, permanent shared and dialog stories, interaction tests and gateway coverage. Keep the existing tracking trigger, range controls, draft format, API and backend unchanged.

**Parallel implementation.** No prerequisite change is known. This change owns the column control, the Assignment controls section of `Components.md`, the matrix, its translations, stories and tests. Wheel work may proceed independently. Coordinate shared design-system exports and documentation with `consolidate-wheel-frontend-architecture`, `deduplicate-wheel-compositions`, `unify-wheel-editions`, `add-sea-of-mist-profiles` and `manage-named-wheels`. Serialize any shared Storybook catalog edits with `organize-wheel-design-catalog`. Each wheel change retains its own fixtures and examples.
