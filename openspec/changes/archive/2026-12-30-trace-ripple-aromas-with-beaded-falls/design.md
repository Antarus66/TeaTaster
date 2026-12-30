# Design

## Context

The user approved revision `231cd6cf` of `tea-views-ripple-waterfalls--c`, merged in #44. The [desktop](reference/desktop.png) and [phone](reference/phone.png) captures show Jasmine across six Spring Mist infusions. The source checkout was `/private/tmp/tea-ripple-preserve-lakes`. The two exclusive files are `frontend/stories/RippleWaterfallsPrototype/RippleWaterfallsPrototype.stories.tsx` and its sibling `paint.ts`.

## Goals / Non-Goals

Preserve the lakes throughout aroma inspection and match the selected vertical wash and three beads. Retain the responsive scene, table, labels, camera and hit testing supplied by the existing design system. Scope is the Ripple pools 3D rendering path.

## Decisions

- Keep the brush with the Ripple pools pigments and artwork. A named typed painter takes the existing canvas, projection and consecutive pair. It saves and restores canvas state. This keeps the material readable and cohesive.
- The existing trace resolver owns eligibility and gaps. Use the same pair for rendering and selection accounting. Project the upper vertex and that vertex at the preceding height. This keeps behavior predictable under different intensities and camera angles.
- Paint the fall before its upper lake and stones. Give the lake painter all of the plane's points and its outline during 3D inspection. Keep selection emphasis in the stone painter. These distinct responsibilities avoid coupling lake geometry to the aroma selector.
- Reuse the production profile scene and review panel in a typed permanent story with the six-infusion fixture. The catalog destination will be `organisms-profile-scene--beaded-fall`. Live and review screens inherit the shared renderer.
- The existing consecutive-aroma study defines pair eligibility across wheels. This requirement specializes the shape and endpoint for Ripple pools.

## Risks / Trade-offs

Overlapping lakes can naturally occlude droplets during rotation. Preserve the approved plane order and compare at the same camera pose. Check the full six lake outlines even when the aroma has no consecutive occurrences, since a trace count alone cannot detect disappearing shores.
