# Design

## Context

`LiveWorkspace` renders the infusion controls and both live panels. `LiveWheel` routes selection changes to the draft model. The design system's `useIntensity` supplies the slider for the wheel, family lists and Ink currents dialog.

## Goals / Non-Goals

Reuse the existing checkbox, caption, divider, slider and draft actions. Keep the preference with the open draft in the workspace. Use the existing API and submission payload.

## Decisions

### Selected design

The user approved revision 1 of Storybook story `tea-views-track-strength--checkbox-and-hint`. Revision 2 reflects the user’s desktop divider mock.

- [Desktop in English](evidence/track-strength-desktop.png) shows Track strength directly above Track infusions in Tasting details. The upper rule follows Notes. The lower rule follows the tracking controls and precedes Brewing. The hold hint stays above the right-hand list.
- [Phone in Ukrainian](evidence/track-strength-phone.png) shows the checkbox above the infusion shortcuts and the hold hint before the selections.
- Show the hint only when the checkbox is clear. Place it outside the scrolling list so that it stays visible.
- Keep the existing touch target and focus treatments. Use the shared typography and spacing tokens.
- The prototype covers the Tea Room wheel. Production stories must also cover a compact aroma surface and the different slider states.

The source is branch `explore/track-aroma-strength`, worktree `/private/tmp/tea-track-aroma-strength`, at base `96356b6f`. The uncommitted story is `frontend/stories/TrackStrengthPrototype.stories.tsx`. Its SHA-256 is `9ab30b07d6040ee0001907eeb122c73948aa9c630710b14a377d6ddbf3ab235b`. Its review link and check live in `frontend/stories/wheelCatalog/data/editions.ts` and `frontend/.storybook/wheels/readingPane.spec.mjs`.

### Shared behavior and ownership

- **Readability.** Name the two activation modes `on-pick` and `on-hold` in a TypeScript string union. Accept an optional mode on the shared intensity editor and default to `on-pick`.
- **Predictability.** Use the same mode for every editable choice surface. In `on-hold`, cancel a press on movement or pointer cancellation and suppress the click after a completed hold. Use the original touch hit for narrow aroma targets.
- **Cohesion.** Let the shared editor own the press timer, slider focus, cancellation and reset. Let the tasting workspace own the checkbox and hint. Let the draft model keep control of picks, strengths and infusion assignments.
- **Coupling.** Pass the mode through the existing editor interface and keep the draft out of the design system. Scope the preference to the open draft. Use a typed callback for strength commits and keep the existing selection callback.

Keep digit shortcuts available in both modes. Keep focus inside the Ink currents dialog when its slider closes. Close the slider on mode changes and keep the last committed strength.

## Risks / Trade-offs

- A phone can retarget its compatibility click to a neighboring aroma. Check the original touch location and ensure a hold opens one slider and never toggles twice.
- An active infusion can scroll the selections list. Place the hint before that list and check that it stays visible when the list scrolls.
- A mode change can remount a choice surface. Check focus restoration on wheel resize, view switch, dialog dismissal and Escape.

### Verification from Explore

Desktop and phone checks passed in English and Ukrainian. They covered both activation modes, tap removal, hold, committing a level and preserving that level after a mode change. All 31 wheel catalog checks passed. The full design run passed 941 Storybook tests and failed the existing 390 px profile header hover test. It stopped before board comparisons.

For revision 2, the browser checks confirmed both desktop rules and the checkbox order in English and Ukrainian. The interaction checks also passed on both phone previews.
