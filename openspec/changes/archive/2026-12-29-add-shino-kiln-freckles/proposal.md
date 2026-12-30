# Proposal

## Why

Separate flat petals make it hard to read the shape of a Shino tasting across infusions. In the selected **H · Kiln freckles** study, a taster can follow one continuous piece of pottery, count its glazed ridges and see exactly where each aroma was recorded.

## What Changes

- Adopt [H · Kiln freckles](http://127.0.0.1:6056/?path=/story/organisms-profile-scene--kiln-freckles) (`tea-views-shino-solid--h`, selected 29 December 2026) for Shino **Taste evolution 3D**. The approved revision shows six softly creased ridges and 43 fired marks on a single opaque, fluted clay body. Those counts describe the reference tasting only.
- Shape each ridge through that infusion’s actual outer aroma measurements. Give each occurrence an irregular dark brown freckle with a warm fired halo. Keep the fine crackle, pores and highlights visually quieter than the marks.
- Turn the Shino wheel in 3D into a shallow saucer with a rounded lip, curved underside, foot and the same warm glaze. Its localized wheel artwork moves with the piece.
- Start Shino 3D with Names off and Infusions on where applicable. Keep the toggles, tracing, table, camera and accessible inspection. Preserve actual heights, empty intervals and the existing guidance for short tastings.
- Use this treatment for live, owner and authorized public 3D views and the existing fixed gallery demonstration. Keep Full wheel and the 2D Painted Petals profile intact.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tasting-profiles` — define the Shino ceramic body, taste marks, saucer, inspection and initial label visibility.
- `tasting-styles` — make the Shino card’s 3D phase match the selected artwork while retaining its fixed sample and motion rules.

## Impact

The frontend design system owns the renderer under `frontend/src/design-system/wheels/designs/Shino/profile/`. Reuse the published wheel model, Three.js, ProfileScene, ProfilePanel, ProfileWorkspace and WheelPreview. Keep their public contracts and versioned colors. This is a rendering change to the existing Shino design. It requires no new edition, dependency, API, stored data, permissions or publication changes.

Keep H in the [wheel catalog](http://127.0.0.1:6056/?path=/story/pages-wheel-catalog--reading-pane) until the permanent Shino 3D story matches the [visual references](design.md#selected-revision) and passes the design, frontend and gateway checks.

**Parallel implementation.** No known prerequisite change. The Shino geometry and material can proceed independently of `add-sea-of-mist-profiles`, which owns Cloudy Mountains. Serialize edits to shared ProfileScene staging, projection painting, WheelPreview, catalog registration and browser checks with that change. Each owns only its design’s dispatch, examples and assertions. Keep the interfaces delivered by `consolidate-wheel-frontend-architecture` and `organize-wheel-design-catalog` stable. Complete shared rendering work before integrating consumers.
