# Design

## Context

`fresh()` starts new local drafts with tracking off. `Tracking` renders an editable stepper or phone shortcuts. `visibleGroups()` supplies an empty current group. The live workspace uses the current number for wheel highlights, brewing fields and the tray.

## Goals / Non-Goals

- Start new drafts with tracking on. Share one navigation policy between both panels.
- Match the approved controls and empty states in the live workspace.
- Limit the design to live Full wheel editing. Saved and shared views, projections, the assignment matrix, and data contracts keep their current behavior.

## Decisions

### Selected design

Use option A, revision 3, `pages-prototypes-infusion-flow--a`. The reference shows [desktop](review/desktop.png) and [Ukrainian phone](review/phone.png) views. The prototype checkout is `/private/tmp/tea-infusion-flow` on `explore/infusion-flow`. Its three exclusive files are in `frontend/stories/InfusionFlowPrototype/`. Preserve them through Apply comparison. Replace them with production stories under **Pages / Live tasting** after verification.

Place minus, the read-only number, and plus in the Selections toolbar at every viewport. In the desktop Tasting details panel, show the tracking checkbox above a horizontal divider. Place 12 CSS pixels above and below the divider. Keep the checkbox reachable on narrow layouts. Use visible and accessible names for the current number and both buttons. See the approved [full details panel](review/details-divider.png).

Use the ruled current group and localized empty text. Place the next action after the recorded groups. Reuse the secondary Button at its content width and 44 CSS pixels high. Center it between its divider lines with 12 CSS pixels of space above and below. Wrap localized text at narrow widths. When the action opens a new group, keep the heading in view and move focus to that group for keyboard activation.

### Shared controls and navigation

Reuse the design system Checkbox, IconButton, Button, InfusionGroup and ScrollTray. Add a read-only stepper variant with a numeric value, accessible labels, and optional previous and next actions. Keep the editable variant and its existing callers. Use semantic spacing and a shared ruled action composition if the production group requires an extension.

The tasting feature owns one typed, pure navigation calculation. Derive ascending recorded numbers from aroma assignments. Derive the trailing empty number from the highest recording, with 1 as the empty initial number and 20 as the maximum. Minus selects the previous recording. Plus selects the next recording, or the trailing empty number when the current infusion has an aroma. The right action selects the trailing empty number from any recorded group. Both actions use the same draft edit path.

Use the existing draft identity and pending guards. Check that the selected target remains valid against the latest draft inside the edit. Preserve recorded numbers and measurements, including gaps in drafts from earlier versions. If an active number falls outside the available choices after recovery or an edit, resolve it to the trailing empty number. If that number is unavailable, use the highest recorded number. Perform the change before showing the next active state. A draft recovered with tracking off keeps that preference.

### Frontend quality decisions

- **Readability.** Name each target by its meaning. Keep the step and start actions explicit.
- **Predictability.** Apply the same navigation calculation to the view and to the draft update. Keep stored pick and brewing edits separate from navigation.
- **Cohesion.** Keep state transitions under tasting. Keep visual controls in the design system.
- **Coupling.** Pass values, optional targets and callbacks to controls. Keep the shared controls independent of the draft model.

Use TypeScript optional targets for unavailable actions. Keep focus and scrolling in the tray. Check disabled behavior, race guards and layout at the feature boundary.

## Risks / Trade-offs

Older drafts can contain gaps and measurements at empty numbers. Navigation skips those gaps, and stored values retain their original numbers. Check a sparse draft, recovery with tracking off, removal of an active infusion, and the limit at 20. The prototype uses an isolated wheel workspace. Compare the production controls with the approved captures inside the existing panels and form.
