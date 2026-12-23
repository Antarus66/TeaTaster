# Design

## Context

The [proposal](proposal.md) changes one shared control. At `3ec5700`, [current tasting](../../../../frontend/pages/new-degustation.tsx) and [Result](../../../../frontend/components/Result.tsx) share [ProfileWorkspace](../../../../frontend/components/profile/workspace/index.tsx). HeaderTabs places the switcher in a slot in the private header or the public share header. The existing 48 px bar draws a bottom rule. Header tabs currently draw their own capsule. The [responsive presentation contract](../../../specs/frontend-compatibility/spec.md) already requires a fitted wheel and grouped wrapping.

### Approved reference

[3B · Centered labels](http://127.0.0.1:6082/?path=/story/pages-prototypes-wheel-plane--centered), export Centered, story `pages-prototypes-wheel-plane--centered`, revision `9d28dfcf5307`. The table links full Spring Mist screens for current tasting. Use the same switcher, layer positions and manual controls in review while preserving each route's actions.

| View | Desktop EN | Desktop UA | Phone EN | Phone UA |
| --- | --- | --- | --- | --- |
| Full wheel | [1440](references/en-1440-wheel.png) | [1440](references/ua-1440-wheel.png) | [390](references/en-390-wheel.png) | [390](references/ua-390-wheel.png) |
| Taste profile | [1440](references/en-1440-plan.png) | [1440](references/ua-1440-plan.png) | [390](references/en-390-plan.png) | [390](references/ua-390-plan.png) |
| Taste evolution 3D | [1440](references/en-1440-tower.png) | [1440](references/ua-1440-tower.png) | [390](references/en-390-tower.png) | [390](references/ua-390-tower.png) |

The source checkout was `/Users/Andrii/Code/Pet/tea-taster`. The isolated catalog lives at `/Users/Andrii/.codex/visualizations/2026/12/23/01a2a28a-5f6f-7850-9268-a7f6ecbdce9d/prototypes/view-switcher/frontend`. Under its `stories/` directory, the selected files are `WheelPlanePrototype.stories.tsx` and `WheelPlanePrototype/{Fixture.tsx,Workspace.tsx,Scene.tsx,geometry.ts,Manual.module.css}`. The command `LC_ALL=C shasum -a 256 WheelPlanePrototype.stories.tsx WheelPlanePrototype/* | shasum -a 256` produced `9d28dfcf53074860475d0e715c65dc7e23da7a4d27bf8a96c55bd8b690c5eb3e`. The study also uses the shared `ViewSwitcherPrototype.module.css`. Preserve the source and all earlier explorations outside the production catalog.

## Goals / Non-Goals

Keep the wheel and scrolls at their existing sizes. Make the sequence inspectable at the viewer's pace. Preserve historical tree identity, measured angles, strength radii including the level 4 fallback, panel state, save semantics, read-only review and public access limits. No data migration or API change.

## Decisions

1. **Centre the text within each tab.** Extend the existing header placement of [Tabs](../../../../frontend/design-system/Tabs.tsx) and [shared styles](../../../../frontend/design-system/ProfileControls.module.css). Retain Circle, Radar and Layers, roving focus, arrow keys, Home, End and panel associations. Use theme caption type (12 px), a 44 px minimum target, stronger selected type, a 12% translucent theme-green wash and a 3 px green edge. Keep focus independently visible. Use balanced inline space around the label (22 px per side in the desktop reference) with a 14 px icon in the leading space. Centring the combined icon and text would shift the text. Stack the icon above the text at 470 px and below. Verify the text midpoint against its own button in both locales.
2. **Limit the rule to the tab group.** Draw a fine baseline beneath the group with the selected edge aligned to it. Remove the full-width border only when the [slot](../../../../frontend/components/profile/workspace/header.tsx) contains the view tabs, including in the public header. Keep the existing bar box, 48 px desktop height and 48 px second row at the compact breakpoint (760 px). No divider between rows or outline around the group. Empty slots and unrelated pages keep their existing border. Preserve Table and Infusions styling.
3. **Localize the view name.** Set `profile.tower` to “Taste evolution 3D” and “Розвиток смаку 3D”. Keep internal `tower`, scene descriptions and camera help stable. Descriptive references to 3D in older scenarios mean this view. Use the current translation provider and update exact accessible-name queries.
4. **Anchor the first tracked plane to the disk.** In [profileGeometry](../../../../frontend/models/profile/geometry/index.ts) remove only the tracked 55-unit offset. With the greatest recorded number N, retain `step = min(85, 425 / max(1, N - 1))` and use `height(n) = (n - 1) * step`. For 1, 3 and 20, heights are 0, 850/19 and 425. Filtering never rebases the model. If the first recorded number is 3, leave two steps below it. An untracked session has no infusion 1 and retains its existing single unnumbered plane at 55. Empty data stays empty.
5. **Use one coordinate system.** Feed the same heights to points, outlines, faces, adjacent washes, projected labels, hit targets, connectors and camera fitting. Check the [scene](../../../../frontend/components/profile/scene/index.tsx) treats zero as a valid last height. Draw the first contour above the disk and guide ink in paint order without a geometric offset. Preserve 2D coordinates, skip washes across missing numbers, and keep the first plane on the wheel through lift, rotation and zoom.
6. **Keep selection manual.** The preview hides the button for comparison. Production must remove the playback control, timer, events, `playing` state, guards and unused translations from the [controller](../../../../frontend/models/profile/interaction/index.ts), contracts and consumers. Keep an independent themed All action in the [panel](../../../../frontend/components/profile/panel/index.tsx) for tracked groups. Preserve its disabled and pressed states, repeat-to-clear, manual number selection, cell and aroma traces. Never advance on elapsed time. Only an explicit number choice changes the working infusion on live return. Preserve camera motion, view transitions, reduced motion and access revalidation. The legacy scenario title “Read and play a long tasting” remains for OpenSpec continuity. Its assertions require manual inspection only.

## Delivery and risks

Shared presentation, state and geometry have separate owners. Verify the unchanged Tabs interface, manual selection contract and numeric heights before composing permanent screens. Use [the task plan](tasks.md) for handoffs.

- A zero-height plane may be obscured by guide strokes. Check single-infusion, sparse, rotated and high-intensity examples and verify tooltips match the rendered dots.
- A longer translated title may collide with navigation. Check guest, member and public controls, 320 px layouts, zoom and both sides of each breakpoint.
- Removing timers can accidentally remove view animation or revocation tests. Keep the corresponding checks and drive them with manual selections.
