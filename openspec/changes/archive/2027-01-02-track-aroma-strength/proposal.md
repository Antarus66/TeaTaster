# Track aroma strength

## Why

Each eligible aroma pick opens the strength slider. Tasters who want to record most aromas without a strength need a direct way to restore quick selection.

## What Changes

- Place the checked **Track strength** checkbox directly above **Track infusions** in editable Full wheel. On wide member screens, place both between the rules below Notes and above Brewing.
- A click, tap, Enter or Space opens the slider while the checkbox has a check mark.
- Clear the checkbox to toggle picks with a short activation and open the slider with a long press.
- Show a hold hint above the list in Selections while the checkbox is clear.
- Keep the existing digit shortcuts and strength values when the taster switches modes.

The user approved revision 1 of Storybook story `tea-views-track-strength--checkbox-and-hint`. Revision 2 adds the lower tracking rule from the user’s mock. See the screenshots in [Design](design.md).

## Capabilities

### New Capabilities

### Modified Capabilities

- `aroma-tasting-layout` covers the checkbox, hint, responsive placement and both selection modes.
- `tasting-wheel` covers mode-aware activation on extended segments and individual aroma choices.

## Impact

The tasting feature owns the preference for the open draft. The design system owns the shared wheel gesture and slider. Reuse its Checkbox, Text and IntensitySlider. Use the existing draft and submission contracts.

**Parallel implementation.** No active proposal supplies a prerequisite or owns these controls. One packet owns the wheel editor. A second packet owns the live workspace, tracking controls and translations. Both use the editor mode contract in [Design](design.md). Integrate the shared editor before the live workspace. The coordinator owns Storybook, browser journeys and the final check.
