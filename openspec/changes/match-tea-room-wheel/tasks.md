# Tasks

## 1. Wheel data and geometry

- [x] 1.1 Add ring metadata to the raw and runtime tree models, the two inner branches, print palette and English and Ukrainian translations. Check all 142 choices for unique identities, both labels and correspondence to the photo.
- [x] 1.2 Implement ordered layout projection. Test the 14 sector starts against [design.md](design.md), the 120 equal outer slots, both inner counts and contiguous subgroup spans including mixed-depth sweets.

## 2. Printed wheel and paper

- [x] 2.1 Replace the sunburst renderer with React SVG and D3 geometry. Draw rules, labels, center emblem and tinted bands. Compare the Ukrainian overview with the card at equal diameter and check both locales for collisions at normal and bold weights.
- [x] 2.2 Add the aged ivory surface, grain and tea marks in tasting-page styles. Check that the paper remains continuous behind the wheel and stains leave controls clickable.
- [x] 2.3 Remove unused chart dependencies and update the lockfile and README diagram description. Confirm no sunburst imports remain and run the production build.

## 3. Interaction

- [x] 3.1 Connect every choice to page picks and derive bold weight and pressed state from selected IDs. Add browser coverage for pointer and keyboard selection across rings, duplicate picks, chip removal, locale changes and fixed label positions.
- [x] 3.2 Implement family and subgroup focus, bounded magnification, pan and reset. Test adjacent touch targets, return to overview and selection retention after resize.

## 4. Integrated review

- [x] 4.1 Run the production page at desktop and phone sizes in portrait and landscape. Capture both languages, compare the Ukrainian wheel against the reference, and confirm one wheel, accessible header, scrolling chip area and no document scrolling with all choices picked.

## 5. Selection feedback

- [x] 5.1 Distinguish hover from selection through label weight across all rings. Remove blue pointer outlines while preserving keyboard focus. Verify both zoom levels, languages, touch and mouse interactions in browser tests.
- [x] 5.2 Match selected and hover borders while preserving extra-bold selected text.
- [x] 5.3 Position selection chips to the right of the wheel with independent scrolling and a narrow portrait fallback. Verify localized and tracked picks after resizing.
- [x] 5.4 Center the wheel independently of selections and wrap chips in rows at the right midpoint. Check position and size before and after adding and removing chips.
- [x] 5.5 Move infusion controls above the chips and maximize the centered SVG with symmetric header-height margins. Verify both tracking states on large screens and check narrow layouts.
