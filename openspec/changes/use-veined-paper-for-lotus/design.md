# Lotus folio rendering design

## Context

The [proposal](proposal.md) covers the selected finish. The [requirements](specs/tasting-profiles/spec.md) extend the current Lotus correspondence contract. Today the Lotus path in `frontend/src/design-system/profile/styles/surfaces.ts` washes each petal from gold through pigment and paper back to pigment. That light band causes the sheen. The projection already determines depth, point positions, selection opacity and labels.

## Approved reference

**C · Veined paper, revision 1** — [tea-views-paper-lotus--c](http://127.0.0.1:6024/?path=/story/tea-views-paper-lotus--c). Captured with all six Spring Mist infusions, names off, infusions on, default camera. Each link opens an original capture of the selected story.

| Viewport | Taste profile | Taste evolution 3D |
| --- | --- | --- |
| Desktop 1100 × 840 | [English](reference/1100-en-2d.png) · [Українська](reference/1100-ua-2d.png) | [English](reference/1100-en-3d.png) · [Українська](reference/1100-ua-3d.png) |
| Phone 390 × 840 | [English](reference/390-en-2d.png) · [Українська](reference/390-ua-2d.png) | [English](reference/390-en-3d.png) · [Українська](reference/390-ua-3d.png) |

Source checkout at selection was `../tea-taster`, main at `835fe30b` plus local files. The temporary story `frontend/stories/PaperLotusPrototype/PaperLotusPrototype.stories.tsx` and its exclusive helper `frontend/stories/PaperLotusPrototype/paper.ts` remain there. They are absent from this clean branch. Preserve the shared `stories/profile/glazedCup.ts` fixture, profile state, paper asset and other catalog entries. Coordinate removal of C and its three catalog links in the checkout containing them after permanent coverage passes. Never replace shared files with copies from another checkout.

## Goals / Non-Goals

Keep the existing centered overhead diagram, 3D camera, responsive sizing, tab order, inspection panel and infusion rail. On narrow screens the same drawing fits the available stage with legible markers and reachable controls. Use the existing motion and reduced-motion paths, including keyboard rotation, drag, zoom and reset. No new layout, material picker, visual theme, wheel edition or write operation.

## Decisions

1. **Readability and cohesion.** Give the design system a single Lotus painter under `wheels/designs/LotusFolio/profile/`. Keep its petal outline, fill, veins, stamens and stem together. Reuse the current Lotus edge math and shared projection. Preserve the existing tip at the final sample. Sort a copy of the points back to front within each plane. A screen overlay would also texture labels and miss occlusion.
2. **Predictability.** Match C with a paper base, the resolved pigment at 72% of the current opacity, two aligned luminosity passes of `frontend/public/paper-fibre.png`, a muted outline and seven vein strokes. Center the stronger vein between three lighter curves per side. Keep the warm stamen cluster. In 2D align the repeating tile with the page in CSS pixels. In 3D assign fibre coordinates to the same model vertices as the outline and veins. Project them with the current camera and use the nearer surface where a petal folds over itself. Restore canvas state before drawing measured marks. Keep the matte base when the image fails.
3. **Geometry.** Draw one green stroke at 62% opacity scaled by lift, about 2.6 model units wide, over the lower petals so it stays visible throughout a rotation. Leave the observation markers and labels clear. Use the actual populated planes before selection filtering. Join successive bases at the center, 33 model units below each tip plane, alternating a gentle bow of up to five units between bases. Project the whole path with the same camera. The prototype assumes six equally spaced levels. For other data, preserve real spacing across gaps and omit the stroke below two populated levels. Never move the measured wheel-plane points. A stroke per aroma would be mistaken for a trace.
4. **Coupling and TypeScript.** Keep the normal Lotus dispatch in `profile/projection/paint.ts`. The prototype's custom surface override disables trace derivation in `ProfileScene/useStage.ts`. Use the production path so consecutive traces, emphasis and hit testing continue unchanged. Pass readonly measured geometry, projection, resolved colors and an optional decoded tile through private typed inputs. Preserve public scene props. Load the shared image once on demand, repaint mounted consumers when ready, detach listeners on disposal and avoid per-frame decoding. Exercise the same path in `ProfilePreview/Still.tsx` and `StyleGallery/WheelPreview/journey.ts` wherever they already render Lotus. No new state in route components.

## Risks / Trade-offs

- Dense overlapping petals can hide observations. Compare selected and all-infusion states, missing scores and traces with the existing parity tests. Keep the stem behind the data and outside hit testing.
- Static previews can miss an asynchronous redraw. Test delayed load, failure and unmount before integrating the permanent stories. Check rotation at phone scale for texture shimmer.
- Concurrent catalog edits can remove unrelated links. Coordinate the files listed in the [proposal](proposal.md). Verify permanent `organisms-profile-scene--petals`, `organisms-profile-scene--open-blooms` and current Lotus review stories from the same catalog row before cleanup. Retain the historical fixtures and add the approved six-infusion comparison if needed.

## Rollback

Revert the Lotus painter and its dispatch together if projection parity fails. Stored tastings and publication metadata require no migration.
