# Shino Iron seam

## Context

The selected reference is **A · Iron seam**, `tea-views-shino-glaze-traces--a`, approved in the Explore checkout `explore/shino-trace-approval` at `ccdf9020`. Open **Tea views → Wheel catalog → Shino → 3D → Iron seam**. Both captures show Almond at 1, 2, 3, 4 and 6 in the same six-infusion fixture.

| Desktop · 1440 × 900 | Phone · 390 × 844 |
| --- | --- |
| [Approved desktop view](reference/desktop.jpg) | [Approved phone view](reference/phone.jpg) |

## Goals / Non-Goals

Approval covers the fired stroke on the cup. Production keeps its existing profile layout, aroma selector, table, camera controls, translations and responsive behavior. The study’s stand-alone selector and infusion readout are review aids. Historical wheel data, exports, the overhead profile and other wheels’ finishes are outside this change.

## Decisions

1. **Reuse the measurement contract.** The shared trace resolver already supplies eligible pairs of the selected outer aroma by stable ID and actual infusion number. Pass those typed, read-only pairs from the scene to the Shino kiln. A second pairing algorithm would risk bridging missing layers. The same geometry serves live, owner and shared views.
2. **Apply pigment to the cup material.** Constrain each span to the exterior at the published bearing between its measured heights. Reuse the freckle material’s iron core, halo, mottling and lighting with the thin, gently uneven stroke of A. Keep the freckles wider than the stroke. A projected chord cuts across curved clay. A separate tube can protrude or cast its own silhouette.
3. **Give the kiln sole ownership of the Shino connector.** Coordinate the Shino branch in the profile scene with the shared projection painter so it emits exactly one connector per pair. Update the kiln’s render cache when the selected pairs or observations change, even if the camera and selection kind stay the same. Preserve the existing occlusion-aware picking, selected-state styling, labelled inspection and 3D failure/retry path.
4. **Keep typed inputs and effects local.** Use the existing selection discriminant and adjacent-pair type for predictable scene inputs. Name the exterior mask and bounded span data in the kiln for readability. Keep the shader, uniform updates and disposal together for cohesion. Keep tasting routes independent of GPU resources and Storybook modules. Inspect steady-state drag and zoom for unnecessary material compilation or allocation.
5. **Replace the study after parity.** During Apply, extend the permanent typed Shino ProfileScene trace story and affected workspace stories using production controls, local fixtures and the real theme. Add the permanent story to the same catalog row before retiring the temporary destination. The study exclusively owns `ShinoTracePrototype.stories.tsx`, `glaze.ts`, `surface.ts` and `Study.module.css` under `frontend/stories/ShinoTracePrototype/`. The fixture `frontend/stories/profile/shino.ts` and the production kiln are shared.

## Risks / Trade-offs

- A folded wall can hide only part of a span. Compare front, oblique and rear views. A fully obscured seam contributes zero visible pigment.
- The prototype modifies shader text at runtime. Integrate the approved distance field directly in the production material and reuse its lifecycle. Check dense sessions up to the supported 20 infusions and context recovery.
- A texture or camera change can disguise a stale selection. At a fixed pose switch between two aromas with different runs, clear the trace, edit an occurrence and compare with the table.

## Production comparison

[Desktop, English, 1440 × 900](reference/production-desktop.jpg) and
[phone, Ukrainian, 390 × 844](reference/production-phone.jpg) show the same six
infusions and camera as the approval. Almond’s measured freckles remain wider
than the fired stroke at the base, waist and shoulder. The fourth-to-sixth gap
and the isolated sixth freckle are visible. The permanent story includes the
production selector and table.

With pose, texture and selection held fixed, toggling only the seam uniform
changed the following numbers of RGB pixels in Chromium’s WebGL framebuffer.
The approved study and production panel give the cup different viewport sizes.

| View | Front | Oblique | Rear |
| --- | ---: | ---: | ---: |
| Approved desktop | 1499 | 2042 | 0 |
| Production desktop | 1646 | 2225 | 0 |
| Approved phone | 405 | 518 | 0 |
| Production phone | 371 | 452 | 0 |

The kiln owns span uniforms and glaze shading. Readability comes from an exterior
distance function in clay coordinates. For predictability the scene passes the
existing read-only adjacent pairs, including an empty selection. Material,
uniform storage and disposal stay together. The projection painter keeps the
table and hit-test marks available, and delegates the selected Shino marks and
connector to the kiln. The tasting routes have no GPU dependency. The TypeScript
boundary uses the shared adjacent-pair type and narrows the existing selection
union. The camera reuses the allocated span vectors and shader program.
