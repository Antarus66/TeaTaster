# Proposal

## Why

Removing a selected flavor or applied filter currently requires aiming at a small cross. Its text glyph sits low inside the hover border, and clicking the label does nothing.

## What Changes

- Adopt the user's selected [Option A, revision 1](http://127.0.0.1:6024/?path=/story/pages-prototypes-removable-chips--a) (`pages-prototypes-removable-chips--a`). Keep compact, content-sized chips with a vertically centered, decorative cross after the label.
- Make the label, padding and cross one removal button. Show a pointer cursor and border on the whole chip, a localized removal title and accessible name, and a visible keyboard focus indicator.
- Remove only the chosen occurrence or filter. Keep original flavor colors, wrapping, read-only saved choices and single-line filter scrolling.
- Verify permanent design-system and screen stories in English and Ukrainian on desktop and phone, then retire the temporary chip study.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `atomic-components` — define the shared removable chip interaction, alignment and touch target.
- `infusion-selection` — replace the separate remove control with a single action for each live choice.
- `tasting-history` — make each applied filter removable across its entire face and name its criterion and value.

## Impact

Start with the shared FlavorChip and FilterChip in `frontend/design-system/`. The selection tray and history filter bar retain their existing callbacks. Update localized action labels, component documentation, Storybook examples and browser checks that assume a nested button. Review affected visual references through `npm run verify:design` and the relevant browser journeys. No persistence, backend, dependency or wheel data changes.
