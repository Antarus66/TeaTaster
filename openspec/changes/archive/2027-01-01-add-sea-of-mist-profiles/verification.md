# Sea of mist implementation review

The approved source is **B · Sea of mist, revision 1**, story `pages-prototypes-cloud-studies--b`. The selection predates the frontend registry at `d41d9aef`. The [reference images](design.md#selected-design) and both behavior specifications are unchanged.

## Ownership and review

The existing Cloudy Mountains design owns [the artwork](../../../frontend/src/design-system/wheels/designs/CloudyMountains/profile/). Its revision 4 descriptor still uses published colors and standard geometry. The registry selects the mist camera. The shared scene owns projection, hit testing, annotations, camera controls and selection. Live tasting retains edit ownership. Review, history and the fixed gallery example keep their existing data boundaries.

| Concern | Decision |
| --- | --- |
| Readability | Separate score grouping, overhead brushwork, solid construction and depth shading. Name the measured radius separately from ornament size. |
| Predictability | Retain the published detailed angle, actual height, optional score and effective level. All matching scores affect fullness. Use the same projected frame for the wheel, volume and marks. |
| Cohesion | Keep both drawings in one design. Isolate volume code behind a dynamic import. Retain the shared trace and annotation passes. |
| Coupling | Keep the registry free of renderers. Only the stage and active gallery clock own relief instances. Stills use the shared flat path. No feature or story imports enter the renderer. |
| TypeScript | Reuse the shared geometry, selection union, profile points and typed camera. Use readonly inputs and a type-only factory contract to avoid a module cycle. |

The full wheel, API, database, flags, publication identities and control contracts are unchanged. No token change or additional package is needed. The illustration uses B’s pigments. Controls use existing semantic tokens. No baseline replacement.

## Visual review

- Compare [Sea of mist](http://127.0.0.1:6024/?path=/story/organisms-profile-scene--sea-of-mist) with [its tower](http://127.0.0.1:6024/?path=/story/organisms-profile-scene--sea-of-mist-tower). Both show 39 measurements across six infusions. The 32-point Cloudy Mountains stories and the gallery’s independent fixed sample remain separate.
- Compare [Edited mist](http://127.0.0.1:6024/?path=/story/organisms-profile-scene--edited-mist) and [Edited mist tower](http://127.0.0.1:6024/?path=/story/organisms-profile-scene--edited-mist-tower). Both show 44 observations. Jasmine recedes and the new Coffee crest extends toward the roast sector. Moss grows toward the rim.
- Checked English and Ukrainian at 1440 × 900 and 390 × 844, plus Czech at 320 × 760. The production tabs and panel replace the prototype’s comparison editor. The first overhead drawing was crowded by unpicked rim labels. The final pass fades those labels as the crests appear. A low angle exposes the rounded sides. Rotation with Names off and Infusions on reveals overlapping curls and changes occlusion. Selecting infusion 3 by touch and returning overhead yielded eight observations.
- Checked empty, untracked, sparse, and 20-infusion samples. Long sessions compress the vertical axis of the solids while preserving their horizontal breadth. Missing levels stay empty.
- [Reading pane](http://127.0.0.1:6024/?path=/story/pages-wheel-catalog--reading-pane) uses a locked projection of the landscape on the Wheel tab. The normal editor requires an inspection provider. The catalog renders the permanent examples directly and retains the original print digests.
- [Saved preview](http://127.0.0.1:6024/?path=/story/organisms-profile-preview--sea-of-mist) and its inspector showed 11 observations, four in infusion 1. No relief module was requested. The gateway checked a renamed wheel with three available choices alongside the stock four-choice configuration.

## Motion and memory

Local Playwright Chromium with simulated viewport sizes and concurrent development checks. Each sample used 19 drag movements, a release, a 350 ms idle interval and three profile–tower round trips. Times include scheduling to the next animation frame. Memory is Chromium backing storage after forced collection, in MiB, before the round trips, after them and after returning to Full wheel. Physical phones were outside this run.

| Fixture | Viewport | Median drag | Settle | Backing storage | Idle depth writes |
| --- | --- | --- | --- | --- | --- |
| Reference | 1440 × 900 | 37 ms | 64 ms | 61.5 → 61.5 → 54.0 | 0 |
| Reference | 390 × 844 | 33 ms | 27 ms | 58.9 → 58.8 → 54.0 | 0 |
| Dense | 1440 × 900 | 26 ms | 38 ms | 57.4 → 57.4 → 54.0 | 0 |
| Dense | 390 × 844 | 32 ms | 33 ms | 58.8 → 58.8 → 54.0 | 0 |

## Verification

- Focused Vitest runs passed 28 registry, resolver and architecture checks and 50 cloud, scene, history preview and gallery checks. The latter use the project’s jsdom environment.
- The production Storybook build passed. All 43 focused Storybook browser checks passed, including profile and tower stories, live, owner, shared and recovery compositions. All 19 wheel catalog and cloud browser checks passed in a separate run. The two sets overlap. Tests cover a reversed lift, changing silhouette, camera reset, failed drawing and retry.
- Ran all requested gateway files against an isolated Compose project with fresh seed data and mock sign-in. The first run passed 32 of 38. All six failures passed on focused retries. The added three-choice named edition test also passed. The owner and anonymous tests exercised a revoked link. The disposable project was removed.
- Lint, TypeScript, 45 architecture tests, 19 visual boards and the production build passed. The first heavily loaded unit run timed out. With three workers all 775 tests across 135 files passed.

### Concurrent checkout

The renderer, its tests and permanent stories entered the shared branch in `f3ae072e` with the study. The wheel catalog grew again in `b0ed4be2`. The two permanent examples and their edited counterparts remained linked to the Cloudy Mountains row in the corresponding modes.

- The first full `npm run verify:design` completed 727 of 737 Storybook cases successfully. A simultaneous static rebuild interrupted eight Ripple and Fan review cases. Two header hover cases timed out. All ten passed on a separate rerun. The original report correctly failed continuity. A read-only comparison by test identity across the two reports covered all 737 cases, the unit results, visual boards, artifact identities and 174 browser test identities. Browser discovery counts do not represent executed journeys.
- In the shared checkout `npm run verify:frontend` stopped at formatting in the concurrently changing history, responsive and saved preview tests and component. A subsequent history change briefly exceeded seven files in `browser/history`. The architecture scan passed after its owner regrouped those files. Sea of mist changes passed the targeted formatting check. No other contributor’s files were reformatted in the shared checkout.

### Final integrated review

- Used isolated build directories to prevent concurrent Storybook builds from deleting the active catalog. A check of the committed wheel catalog at `b0ed4be2` plus the new mountain journey passed 728 unit cases and 19 boards. Its duplicate catalog run was interrupted after a Ukrainian sign-in tooltip contrast failure. That case passed on retry and in the integrated catalog. An intermediate integrated `npm run verify:design` passed 803 of 804 Storybook cases. The desktop tab hover check passed on retry.
- Ran `npm run verify:frontend` again on a fresh copy. Compared the source, stories and browser tests with the original checkout after the concurrent formatting fixes. Architecture (45 tests), formatting, lint, TypeScript, all 777 unit cases, the static build and **all 807 Storybook cases in one run** passed. The architecture scan reported 207 advisory warnings, including function length in the cloud artwork. The longer functions contain drawing sequences and the numerical depth pass. The production build passed separately.
- Reopened the live catalog on port 6024 in the original checkout. The four permanent profile and tower stories showed 39 and 44 measurements respectively on English desktop and Ukrainian phone. The original study was still present. The live catalog, permanent fixtures and integrated scene use the same production drawing path.
- The combined command stopped at visual boards. Four workspace cases matched the exact 21,534-pixel roller changes documented by the scroll-panel owner in `c67348b0`. Rechecked against that change’s reviewed references. Those four passed. No reference or threshold was authored by this change.
- The latest full board run passed 17 of 19. Board 3 (History drawer) differed by 20 pixels and board 7 (account menu) by 23 pixels. Both differences were within x 1078–1091 and y 526–528 at 1440 × 900. The largest channel differences were 1 and 2 respectively. The underlying history fixtures rendered Classic wheels. Their profile canvases ended at x 955 or earlier. In three targeted repetitions the drawer passed twice and the account menu passed three times. Repeating the complete set reproduced both differences.
- Continuity confirmed routes, styles, 720 stories, components, overlays, reference hashes, unit cases and Storybook results. It rejected the failing visual report. A separate read-only comparison including focused retries covered all 19 board identities and 174 browser identities. This does not clear the failed combined check.

### Cleanup status

Tasks 4.5 and 5.1 remain open. The OpenSpec Apply cleanup rule requires successful verification before retiring the selected study. Keep all nine files in `frontend/stories/CloudStudiesPrototype/`, the temporary catalog links and the permanent examples. After the visual check passes, refresh the live index, remove only the [listed study files](design.md#selected-design) and their temporary references, and verify that only `pages-prototypes-cloud-studies--b` disappears. Preserve the other Tea views and the reference captures. Rerun both checks after removal.

## Single-body refinement

After the first production review the user asked for each infusion to read as one solid cloud. This supersedes B's spiral tails and narrow connecting arcs in the tower. The earlier reference captures and study remain available for comparison. The 2D painter and its curled ink crests are unchanged.

- The Cloudy Mountains volume module owns the change. Every lobe contains the center of its infusion, so the body and its orthographic silhouette are star-shaped. Shoulders and a central dome fill the space between readings. Bearings orient the lobes, strength sets reach and thickness, and the original plane spacing limits height. An empty plane contributes no solid.
- Geometry, projected depth and shading have separate typed helpers. The depth pass blends the pigments in the image buffer. Only the outer silhouette receives an ink contour. Focus groups complete infusions before drawing, keeping a traced aroma or cell on the same body. The shared scene retains the measured markers, inspection, camera and hit targets. No new dependencies, tokens, feature logic or API changes.
- The [Single Infusion Mist story](http://127.0.0.1:6024/?path=/story/organisms-profile-scene--single-infusion-mist) isolates the eight observations in the third reference infusion. Verified the view from near overhead, from a low side angle, after orbit and after reset. Reviewed the six-infusion tower, the edited tower, sparse, dense, untracked and 2D reference stories. The seven examples rendered at 1440 × 900 in English, 390 × 844 in Ukrainian and 320 × 760 in Czech using Chromium.
- The geometry test checks common overlap and spacing. A separate test flood-fills the actual depth buffer at four azimuths and four elevations, including horizontal and overhead. Each view contained exactly one connected body and one connected exterior. All 38 focused unit tests, targeted formatting, ESLint, TypeScript and strict OpenSpec validation passed.
- Five gateway tests passed on a fresh disposable local project, including draft isolation, gallery hover, mobile inspection, owner and anonymous review, revocation and the renamed three-choice edition. Removed the disposable project after verification.
- The production build and all 778 unit tests passed. The isolated `npm run verify:design` run passed 797 of 819 catalog checks, including the cloud stories, orbit and recovery. Twenty-two History checks flagged accessible names. After concurrent History edits, rebuilt the catalog from the current checkout. The targeted rerun passed 82 of 85 cases, including all 19 previously failing album and calendar cases. Only the three History years prototype options still failed `label-content-name-mismatch`. The updated build passed all 19 visual boards without changing references in this work.
- `npm run verify:frontend` stopped at two unrelated architecture violations in `stories/YearBrowserPrototype/YearBrowser.stories.tsx` (relative stylesheet import and inline JSX callback). A second architecture scan confirmed both. This replaces the earlier History pixel differences as the outstanding verification issue. The selected temporary study remains unchanged pending the cleanup gate.

## Manuscript brushwork

The user requested more of the 2D drawing on each solid infusion. The Cloudy Mountains design owns the change under `frontend/src/design-system/wheels/designs/CloudyMountains/profile/`. The shared projection, controls, observation model, editions, routes and access rules are unchanged.

- **Readability.** Separate the rounded silhouette, closest visible surface and painted details. Colored markers continue to show measured positions.
- **Predictability.** Every lobe contains the same center. Paint samples the visible point in infusion coordinates and has no effect on coverage or hit testing.
- **Cohesion.** The 2D and 3D drawings share the crest painter. Each 3D crown uses only its own picks. The volume module owns the wrapping side washes and their bounded maps.
- **Coupling and TypeScript.** The brushwork accepts typed layers and the four projection fields needed for surface coordinates. It uses existing tokens, pigments and canvas APIs. No new package, feature import or public API is required.

### Observations and checks

- Reviewed **Single Infusion Mist** (eight marks) and **Sea Of Mist Tower** (39) from the side, in orbit, from above and after reset. The pale-edged ink curls follow the surface and vanish around its far side. Also reviewed **Edited Mist Tower** (44), **Sparse Mist** (12), **Dense Mist** (129), **Session Mist** (five) and **Sea Of Mist** (39) in the live catalog on port 6024 at 1440 × 900 in English, 390 × 844 in Ukrainian and 320 × 760 in Czech.
- Compared the previous and shared 2D painters in Chromium with the same 39 observations, labels, fonts and canvas dimensions in each locale. All three rendered identical PNG data. This comparison isolates the painter from separate wheel edition changes.
- All 39 focused tests passed. The depth mask contained one body and no enclosed air in 16 views. The new projection test recovered the same point on a raised cloud at three camera settings and two sample densities.
- Local Chromium drag samples on the six- and twenty-infusion stories at desktop and phone widths gave median frame intervals of 17–19 ms. Full detail returned in 23–53 ms on release. No further surface draws occurred during 350 ms at rest. The 3D canvas detached on exit after three view switches.
- Five gateway tests passed on a new disposable local stack, covering the style gallery, hover, editing, phone inspection, owner and anonymous review, revocation and the renamed three-choice wheel. Removed the test stack and its private volume afterward.
- **Profile preview / Sea Of Mist** rendered its 13 readings without loading the volume module. All nine permanent Profile scene mist stories passed, including Empty Mist. The browser checks for lift reversal, orbit, release and retry passed.
- The production build, strict OpenSpec validation, formatting of the changed drawing code, lint, TypeScript, all 779 unit tests and all 19 visual boards passed. No baselines changed. Used a separate checkout snapshot for the static build and verified that its Cloudy Mountains profile sources matched the live checkout.
- `npm run verify:design` passed 815 of 818 Storybook tests. Only the unrelated **History years** prototype A, B and C stories failed `label-content-name-mismatch`. Ran the visual boards separately. `npm run verify:frontend` stopped at the same prototype's relative import and inline JSX callback, confirmed by a fresh architecture scan. Continuity did not run. Tasks 4.5 and 5.1 remain open and the selected study remains available.
