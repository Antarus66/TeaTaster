# Design

## Context

See the [proposal](proposal.md) and [Matrix editor scenarios](specs/infusion-selection/spec.md). `AssignInfusions` already computes occupied ranges and incomplete rows from staged assignments. Its visible row prompts and footer both use error styling. The shared `InfusionRanges` currently fills a separate strip above the table.

## Approved reference

**B · Beside the title**, revision 1, [open in Storybook](http://127.0.0.1:6153/?path=/story/pages-prototypes-infusion-navigation--b). These captures show the dialog at the stated viewport sizes.

| Viewport | English | Ukrainian |
| --- | --- | --- |
| 1440 × 900 | [Desktop](references/desktop-en.png) | [Desktop](references/desktop-ua.png) |
| 390 × 844 | [Phone](references/phone-en.png) | [Phone](references/phone-ua.png) |

Source checkout `/Users/Andrii/Code/Pet/tea-taster`, branch `main`, HEAD `bf7c3ebf72fe50117e9914a7ee9f0917ac5e7f62`. The two untracked files exclusive to this review are `frontend/stories/InfusionNavigationPrototype.stories.tsx` and `frontend/stories/InfusionNavigationPrototype.module.css`. Only the selected export remains. Retain both files until the final Apply cleanup task. Keep the shared `LiveFixture.tsx`, production files and screenshots.

The prototype opens directly with five editable rows. Jasmine has 1 and 2, Light honey has 2 and 3, Raspberry has 3 and 17, and Lemon and Rose are unassigned. This illustrates an intermediate edit. For permanent coverage, open the real first-enable dialog with all five unassigned and stage those six checks, then return to 1–5. This respects the filter that hides previously assigned picks on resume.

## Goals / Non-Goals

Keep all four ranges visible and easy to reach while giving the table more space. Preserve the existing draft guard, entry rules, table semantics, square checkbox cells, removal and focus behavior. The prototype's direct opening and reopen button are preview aids only.

## Decisions

1. **Restyle the shared control first.** Keep `InfusionRanges` controlled through `start`, `onChange`, `occupied`, `label` and `occupiedLabel`. Its existing consumers use the same assignment pattern, so update the shared styles and RangeButtons story without adding a second control. Verify one pressed range, direct keyboard activation, visible focus and simultaneous occupied ranges before integration.
2. **Separate visual size from hit area.** Use four equal buttons, each at least 44 × 44 CSS px. Inset the painted surface by 8 px vertically and 2 px horizontally. Use the existing tint and green tokens for the selected 28 px high rounded surface and bold label. Other labels use muted text and a paper tint on hover. Keep the 4 px occupancy dot independent of pressed state and retain its accessible description. Keep the focus outline on the whole target.
3. **Let the header wrap as a unit.** In `AssignInfusions.module.css`, align the dialog title and a 256 px group at opposite ends of a wrapping header. Center the complete group on its own line on phones, up to 300 px wide within the available space. Allow a translated title to wrap without splitting the range group. Keep the header and footer outside the scrolling rows and keep the number headings sticky. Hide the range group when the last editable row is removed.
4. **Give one visible instruction.** Use shared `Text` with muted tone, caption size and status semantics for `ui.assignEach`. Its color follows `--tt-color-muted`, the same token used by the local draft notice. Keep the hint beside the actions on desktop and above them on phones. For each incomplete aroma, associate the row header with localized `ui.chooseInfusion` through an accessible description without adding visible text or row height. Preserve checkbox names. Remove the description when assigned, including on a different range. Derive hint visibility and disabled Confirm from the same existing validation check. Preserve the separate empty-state message.

## Risks / Trade-offs

- Less visible row guidance → test partial assignments across ranges and verify the row descriptions with accessibility tooling. A blank current page alone cannot establish that an aroma is unassigned.
- Shared spec and story launch changes → coordinate with `compact-tasting-details` as described in [Impact](proposal.md#impact). Keep entry decisions with that change. Compare the dialog surface independently of any concurrent workspace artwork changes.
- A text lookup alone can pass for visually hidden content → combine role and description assertions with rendered comparisons and target measurements in both languages.

## Migration Plan

Ship shared styles and the production dialog together. No data migration is needed. Rollback restores the prior range and guidance presentation without changing saved assignments.
