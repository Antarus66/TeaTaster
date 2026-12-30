# Design

## Context

The [proposal](proposal.md) changes the Shino renderer used by the tasting workspace, review and gallery. The existing Shino Painted Petals scenario requires a fluted body. Shino Kiln freckles requires a closed, lobed top. The [profile delta](specs/tasting-profiles/spec.md) replaces both descriptions. The [gallery delta](specs/tasting-styles/spec.md) keeps the fixed sample and static fallback.

## Selected design

**E · Open cup, revision 1** was selected in Tea views → Shino contours, export `E`, story `tea-views-shino-contours--e`. Source checkout `/Users/Andrii/Code/Pet/tea-taster-shino-directional`, branch `codex/shino-directional`, base `a3b330e8e50ce256619898c8e1e30a1f77ad43fc` plus the local uncommitted study. These captures preserve the choice independently of the server.

| Reference | What to compare |
| --- | --- |
| [Desktop, Ukrainian, 1440 × 900](evidence/desktop-ua.png) · [English, 1140 × 560](evidence/desktop-en.png) | One side, 19 marks. Broad first level, narrow third, fuller fourth. The final contour carries a separate rolled lip. |
| [Phone, Ukrainian, 390 × 844](evidence/phone-ua.png) | Same pose above the panel. Keep the saucer, level buttons and controls reachable. |
| [Tilted view](evidence/tilted.png) | The opening follows the uneven outline. The rim catches light and the inner glaze darkens with depth. |
| [Turning](evidence/sample-1.png) · [Single note](evidence/sample-2.png) · [Tieguanyin](evidence/sample-3.png) | Respectively 15, 3 and 43 points. Each sample has its own direction, width and mouth. Single note has three levels with one point each. Also test a single drawable level separately. |

The temporary files live under `frontend/stories/ShinoContourPrototype/`. The typed story `ShinoContourPrototype.stories.tsx` contains the reference samples. `forms.ts` defines the wall and lip, `ridges.ts` builds the mesh, `surface.ts` adapts the kiln and `Study.module.css` styles the comparison. Review controls and the top row of sample choices are for comparison only. The production view keeps its current layout, localized labels, camera defaults, Names and Infusions behavior and shared panel state.

## Goals / Non-Goals

**Goals.** Let the silhouette communicate the distribution even with the taste marks obscured. Keep every observed position exact, the clay opaque and the opening convincing from the side and above.

**Non-goals.** No new wheel, user setting, stored shape or change to the scoring scale, Full wheel, Painted Petals or other styles. Leave the saucer geometry, print, lettering and camera framing intact.

## Decisions

### Shape the outer wall from measured contours

Use the existing pinned Shino model from `sceneGeometry`. Sample each drawable plane’s folded outline at a common set of angles that includes every actual bearing. Use the shared outline to turn inward across wide gaps. Near a measured direction, soften the shoulder toward a smooth interpolation between adjacent strengths. Blending across the whole gap would fill the empty side again.

For a reproducible match, the study weights that interpolation by 0.68 divided by (1 + (d / 0.85)⁴), where d is the angular distance in radians to the nearer endpoint in the gap. Preserve the observed radii exactly. Test opposite directions, a single note, close unequal scores and a gap crossing zero degrees. A positive center clearance prevents pinching through the axis.

Interpolate radius along height at each bearing with monotone cubic spans. Honor actual height differences when levels are missing. Limit slopes at a local peak or valley to avoid overshoot. Omit the periodic twist and the per-span bulge. Use a fine iron-stained edge through each drawable plane, with an irregular freckle and halo only at an observation.

### Turn the last edge into a vessel

Continue above the last drawable edge to a slightly flared lip. In E the radius grows about 7% over 21 model units before a rounded return rises another 5. Turn inward with thickness limited by the local radius, then run back down the inside and seal the recessed floor above the underside. Keep these dimensions as visual references and protect thin areas and low single-level vessels from intersecting surfaces. A single level at ground height needs positive floor thickness. Raised sessions and a first drawable level above zero must keep their actual heights.

Use one watertight mesh with a visible cavity. A dark patch on a flat cap would lose the sense of depth when tilted. Give the inner wall correctly oriented normals and shade it by depth below the rim. Keep object-space crackle, pores and warm iron variation stable during orbit. Use a separate surface classification for the lip and interior so they cannot create a zero-distance measurement ridge or a duplicate freckle. Keep decoration out of the inspection model.

### Integrate through the existing renderer

- **Readability.** Separate contour sampling, height interpolation, lip construction and material shading within the Shino kiln. Keep the seven-file folder constraint in mind when grouping helpers.
- **Predictability.** Keep the typed `ridgedBody(Geometry)` contract returning a buffer geometry or no body. Keep `createKiln` artwork, visibility and disposal behavior. Unit tests must verify anchor coordinates, edge pairing, winding, finite normals and distinct measured heights before integrating the surface.
- **Cohesion.** Shino owns the mesh and glaze. Implement the inner shading directly in the kiln material. The prototype’s shader string replacement and overlaid surface are temporary. Retain the production raycast against the cup and saucer, clear visibility caches with the pose, and keep the existing trace painter, focus, keyboard and touch inspection. Hidden marks remain reachable through the panel.
- **Coupling.** Reuse the lazy `useKiln` lifecycle, shared projection, controls, semantic tokens, `ProfileScene`, `ProfilePanel` and `WheelPreview`. Keep camera and selection updates independent of geometry creation. Preserve disposal, context-loss recovery, reduced motion and empty guidance. Use the gallery’s existing fixed sample with the same renderer.

### Permanent evidence and retirement

Update `organisms-profile-scene--kiln-freckles` and the existing Shino phone, focused, sparse, empty and unavailable stories. Preserve the 43-point example. Add typed production examples for the directional cases with stable fixtures. Verify the review, live, shared and gallery compositions before replacing the temporary Open cup catalog link under Shino → 3D with a verified permanent example. Keep the earlier Soft shoulders reference and its shared helpers available. Retire only E’s temporary export, branch, unique helpers and catalog registration after comparison. Keep these captures, the existing Kiln freckles link, the Wheel and 2D entries and unrelated catalog additions.

## Risks / Trade-offs

- **The rim could look like an extra infusion.** Keep it above the final fine edge, free of measurement pigment, numbers and targets. Check the single-level case from above.
- **The wall could obscure true points or reveal rear marks.** Test rotation into view, occlusion by the rim, tracing, focus and reset against the production scene. The study establishes appearance only.
- **More geometry could slow dragging.** Bound subdivisions for long series, share buffers across camera changes and check disposal on sample changes and retries.
- **Catalog drift.** The checkout predates upstream’s 2D infusion links. Reconcile catalog edits against the integration base. Compare named destinations and preserve the independent header behavior. The previous prototype verification saw intermittent header hover screenshot timeouts. Record any recurrence separately and keep the visual baselines intact.
