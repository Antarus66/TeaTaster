# Design

## Context

`useIntensity` uses a hold timer and pointer capture before it opens `IntensitySlider`. The usual pick action calls `toggle`. The tasting feature scopes edits to a draft, a wheel and an active group. The design system supplies the detailed wheel, compact lists and the Ink currents dialog.

## Goals / Non-Goals

**Goals**

Share one way to select or reopen any eligible aroma in Full wheel. Keep a plain pick usable immediately while its slider shows a tentative value.

**Scope**

Use the existing control, local draft, infusion groups, and save and review formats. Use the existing chip removal control.

## Decisions

### Selected interaction

The user selected **A · Open on every pick** in Storybook. The story ID is `tea-views-aroma-intensity--on-pick`. The base revision is `2aa1b91f`. The rendered prototype uses `PickStrength.tsx` at blob `cf076d14` and `StrengthPopup.tsx` at blob `35802e76`.

The preview uses a Tea Room fixture and one sample infusion. It shows the fits at [1440 × 900 in English](evidence/desktop-en.png) and [390 × 844 in Ukrainian](evidence/phone-uk.png). The wheel stays in its region. Selections is beside the wheel on desktop and below it on the phone.

A first activation highlights the aroma and adds its chip. The compact panel opens near the choice and fits the viewport. It uses the existing slider, scale and tasting phrase. A repeat activation uses the recorded intensity or the tentative 4. A committed level updates the chip. Zero clears the intensity. Dismissal leaves the pick at its last committed intensity. The chip removes the pick. The Selections panel omits the hold instruction.

The source is the task worktree `tea-aroma-intensity-on-pick`, branch `explore/aroma-intensity-on-pick`. The temporary files are under `frontend/stories/AromaIntensityPrototype/`. Tea Room → Wheel links the preview from `editions.ts`. The catalog fixture and count include this link. Keep it until the permanent live stories pass.

### Shared control and feature ownership

| Decision | Design |
| --- | --- |
| Readability | Use one activation path for eligible aromas. Name the draft action separately from the intensity commit. |
| Predictability | Check the current group during each edit. Add a pick only if that group lacks it. Open or retarget the slider on a single activation. |
| Cohesion | Keep anchor, focus, positioning and dismissal with the shared intensity interaction. Keep draft persistence and chip removal in tasting. |
| Coupling | Pass the stable aroma ID, committed value and a typed edit callback. The design system reads no draft state. Use the public slider and chip contracts. |

Use the resolved aroma and its focusable control after the wheel routes the input. Preserve the touch correction for narrow tap targets. Let each list or dialog retain its own group navigation and focus rules. Use the same editor in the detailed rim, illustrated wheel center, FamilyBrowser, Shino list and Ink currents dialog.

Keep the UI action for eligible aromas separate from the toggle for inner choices. The feature makes the add action idempotent for the active group. A second activation of the same pick selects the existing intensity for editing. A second activation on another aroma replaces the editor and processes the new pick.

### TypeScript contracts and effects

Use a typed activation with a resolved aroma and an HTML or SVG opener. Use optional `Intensity` for the committed value. A value of `undefined` represents an unset intensity. Keep the pending slider position local to the slider. Reuse the current numeric shortcuts.

Bind the editor to the draft, wheel and active group. Include pending and view state in its lifetime. Check the draft and group again when the feature persists an edit. Drop tentative input on context changes. Use the existing storage error path if the pick edit fails.

## Risks / Trade-offs

- Another tap on a selected aroma now edits intensity. The existing chip remains the removal target.
- Touch retargeting can cross a narrow sector. Resolve the same aroma for the pick and slider.
- An outside press can also activate another aroma. Close the prior slider and let the next valid activation proceed once.
- The Ink currents dialog has its own Escape action. Close the slider first and return focus to the aroma.
- A draft or infusion change can occur while the slider has focus. Recheck the edit context before persisting a level.
- The preview covers the Tea Room fixture. Check Shino and the other production choice surfaces with their real layout and draft state.

## Migration Plan

Deploy the frontend through the existing release process. The feature reads the existing draft and intensity fields. Use the previous frontend build for rollback.
