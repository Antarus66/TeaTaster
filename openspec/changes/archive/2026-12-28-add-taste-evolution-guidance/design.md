# Design

## Context

The approved ground-level revision of A uses `pages-prototypes-infusion-hint--a-caption` in `frontend/stories/InfusionHintPrototype.stories.tsx` from the working tree at `/Users/Andrii/Code/Pet/tea-taster` (base 09e9f30). Its two fixtures are inline. LiveFixture and liveDraft are shared and must remain.

The captures below are the visual reference. During the preview an isolated browser override changed the unnumbered layer height from 55 model units to zero. The temporary story alone still uses the original geometry until implementation. The tracked fixture already renders infusion 1 at zero.

| Story argument | Phone | Desktop |
| --- | --- | --- |
| tracked=false | [Tracking off](previews/off390en.png) | [Tracking off](previews/off1280en.png) |
| tracked=true | [One infusion](previews/on390en.png) | [One infusion](previews/on1280en.png) |

## Goals / Non-Goals

Explain the next step in the editable tasting and align both starting profiles with the wheel. Preserve the wheel, styles, table, tabs, review screens, top-down projection and empty-state behavior. No new controls, persistence or migration.

## Decisions

- **Ground plane.** Pass the live context from ProfileWorkspace through typed SceneProps to ProfileScene. In useStage, supply a typed unnumbered-layer placement to profileGeometry and include it in the model memo dependencies. Choose the wheel plane for live sessions and retain the existing default for reviews. Keep placement independent of the translated caption and camera animation.
- **Geometry.** For an unnumbered live group, set the plane height to zero and keep its number undefined. Use that height for points, contours and inspection targets. For numbered groups retain `(number - 1) * step`, even when only a later group is visible. This keeps gaps intact and avoids moving the wheel or fabricating infusion 1.
- **Readability.** Derive a typed caption key or undefined in one pure decision. Live 3D with tracking off takes precedence. With tracking on, only one recorded group qualifies.
- **Predictability.** Use the unfiltered groups supplied by liveProfile, which excludes empty rows. Count groups before trace and selection. Preserve actual infusion numbers including gaps. No effect, observer, portal or duplicated state is needed in production.
- **Cohesion.** ProfileWorkspace knows the mode. Pass an optional typed guidance key to ProfileScene with an absent default for other callers. Gate rendering on settled 3D. Verify both keys and absence in shared tests before integrating live stories.
- **Coupling.** Keep draft access in tasting. Reuse shared Text and existing locale catalogs for English, Ukrainian and Czech. Use semantic green text centered near the top of the stage with token spacing, natural wrapping and no background. Expose a polite status without taking focus or intercepting gestures.

## Risks / Trade-offs

Long translations may overlap labels on short screens. Check rotation, zoom and wrapped lines against the captures. Keep the existing empty feedback available. A selected empty infusion still needs a recorded choice to count.

Check that the wheel does not obscure the contour or intercept its targets at height zero. Permanent ProfileScene and live tasting stories must cover both ground-level states, their captions and the later raised layer without a caption. Compare against the approved captures before removing the temporary story and confirming permanent coverage in the rebuilt catalog. Rollback restores the default unnumbered placement and removes the optional guidance and translations without data changes.
