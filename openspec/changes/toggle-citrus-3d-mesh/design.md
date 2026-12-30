# Citrus 3D mesh control

## Context

The approved story is `tea-views-citrus-mesh--inline-checkbox`, revision 2, the right-aligned bottom toolbar. The prototype lives in the dedicated checkout `/private/tmp/tea-citrus-mesh-review` on `codex/citrus-mesh-review`, at `frontend/stories/CitrusMeshPrototype/CitrusMeshPrototype.stories.tsx`. It reuses the Spring Mist fixture and has no exclusive fixture or helper files.

| View | Default | Mesh enabled |
| --- | --- | --- |
| Desktop, English | [Petals](reference/desktop-off.jpg) | [Connecting surface](reference/desktop-on.jpg) |
| Phone, Ukrainian | [Petals](reference/phone-off.jpg) | [Connecting surface](reference/phone-on.jpg) |

## Goals and scope

Present three independent display choices in the existing Citrus 3D toolbar. The selected story isolates the checkbox group and overview. In the complete scene, retain zoom and reset on the left, the responsive rotation hint, and the existing per-aroma inspection interactions.

## Decisions

- **Readability.** Extend the shared CameraControls toggle group with an optional, explicitly named mesh control. Reuse its Checkbox, label, focus styling and spacing. Keep Names, Infusions when available, then Mesh in one right-aligned group. Supply the label through the existing English, Ukrainian and Czech resources.
- **Predictability.** Initialize the boolean to false for a fresh workspace. Own it alongside the other profile display choices so redraws and switches between tabs preserve the setting for that tasting. A native checkbox supports touch, label activation and Space.
- **Cohesion.** Gate the two mesh drawing calls in the Citrus painter. Preserve paintPerimeter, paintSegment, marker and paintTrace, including the trace drawn alongside an isolated mesh. Reuse the current geometry and its gap rules.
- **Coupling.** Only the Citrus 3D scene supplies the optional control. Keep the typed boolean in presentation state and pass it explicitly to the painter. Existing CameraControls callers can omit it. No API or saved tasting migration is required.

## Risks and verification

The prototype omits the camera buttons and focused-aroma mesh. Verify both on the integrated screen. Check the right edge and camera controls together on a narrow phone with localized labels. Compare default, enabled and cleared states against the references, using identical observations and camera position. Exercise adjacent and missing infusions, a focused aroma, and a session with no possible connections.

Use one implementation branch because the control contract, scene state and renderer need coordinated changes. The selected story and its Citrus 3D catalog entry stay discoverable until Apply verifies and links the permanent replacement.
