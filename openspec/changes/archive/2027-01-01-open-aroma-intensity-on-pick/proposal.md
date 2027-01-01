# Proposal

## Why

The live wheel hides the intensity slider behind a hold gesture. The instruction in Selections asks tasters to learn a second action for each aroma.

## What Changes

- Open the existing intensity slider on each click, tap or keyboard activation of an eligible aroma in Full wheel.
- Add a new pick immediately with its intensity unset. A second activation of a selected aroma reopens its slider. The Selections chip still removes the pick.
- Remove the hold instruction from Selections. Keep intensity optional and keep the tea rating independent.
- Use the selected Storybook option **A · Open on every pick**. Its ID is `tea-views-aroma-intensity--on-pick` and its revision is `2aa1b91f + cf076d14 / 35802e76`.

## Capabilities

### New Capabilities

### Modified Capabilities

- `aroma-tasting-layout` changes the trigger, dismissal and removal of the live intensity editor.
- `tasting-wheel` aligns the detailed wheel and compact aroma lists with the same activation contract.

## Impact

The tasting feature owns draft edits and Selections. The design system owns activation on the wheel, in compact lists and inside the Ink currents dialog.

Reuse `IntensitySlider` and `FlavorChip`. Use the existing local draft, infusion and intensity fields. The design uses the existing API and storage contracts.

**Parallel implementation.** The tasting and design system owners cover wheel intensity, its live callers and their tests. The active plans have independent owners and no known prerequisites for this proposal. Check the shared editor contract before wiring the live tasting. Start the related Storybook and gateway checks after integration.
