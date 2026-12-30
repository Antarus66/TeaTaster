# Tasks

## 1. Build the cup in the shared design system

No other change blocks the Shino kiln work. Keep geometry, material and visibility edits in order because they share surface attributes. Run frontend commands from `frontend/`.

- [x] 1.1 Preserve the approved inputs in deterministic Storybook fixtures. Confirm the one-sided, turning, single-note and Tieguanyin samples produce 19, 15, 3 and 43 outer occurrences respectively, using the existing Shino tree and pinned model.
- [x] 1.2 Implement directional contours and smooth height interpolation in the Shino kiln. Extend `ridges.test.ts` to verify every original coordinate within 0.0001 model units, inward returns across a half turn and larger gaps, adjacent unequal strengths, direction changes, score edits, skipped levels and the 5, unset, 1 sequence.
- [x] 1.3 Form the rolled lip, inner wall, floor and underside. Check paired mesh edges, consistent winding, finite normals, positive wall and floor thickness, and exactly one measured edge per drawable height. Exercise empty, single-level, elevated, untracked, two-point and dense long series, including a ground-level single point.
- [x] 1.4 Integrate the material and visibility logic in the production kiln. Check that the rim and inside carry no extra marks or hits, the glaze stays fixed under orbit, and an obscured freckle becomes selectable only when visible. Run kiln geometry and lifecycle tests, including context loss and disposal.
- [x] 1.5 Update the typed production `ProfileScene` stories in the same change. Preserve Kiln freckles and the phone, sparse, focused, empty and unavailable examples. Add the directional fixtures and compare with [E](design.md#selected-design) under matching camera settings. Document the Shino renderer contract and record any visual differences.

## 2. Integrate and compare

After group 1, workspace checks and gallery checks can proceed independently in their own stories and tests. Coordinate shared catalog files in 2.3 after both checks.

- [x] 2.1 Exercise live, owner and authorized public views with the shared scene and panel. Extend the profile Storybook checks for rotation, tilt, zoom, reset, Names, Infusions, selection, hidden points, aroma tracing and recovery. Confirm keyboard, pointer and touch access, unchanged Full wheel and Painted Petals, and retained selection across transitions.
- [x] 2.2 Verify the fixed Shino sample in the production StyleGallery stories. Check the same open cup on desktop hover, restoration on leave and the stationary wheel for phone, touch, keyboard focus, reduced motion and unavailable WebGL. Confirm no changes to the draft.
- [x] 2.3 Link the permanent directional example under Shino → 3D. Reconcile upstream links in `stories/wheelCatalog/data/editions.ts` and `.storybook/wheels/originals.*`. Run `npm run storybook` and compare the permanent and temporary E stories in English and Ukrainian on desktop and phone, including a tilted view. Record stable IDs, screenshots and review results before retiring anything.

## 3. Verify and retire the temporary E example

After group 2, verify the integrated frontend before removing the temporary selection. Keep the final cleanup and catalog checks together.

- [x] 3.1 Run `npm run build-storybook` then `npm run test:storybook -- wheels/`. Verify alphabetical rows, search, localized direct links and preserved Shino Wheel, 2D and 3D destinations at desktop and phone sizes.
- [x] 3.2 Run `npm run verify:architecture`, `npm run verify:design` and `npm run verify:frontend`. Review visual differences per `verification/README.md`. Record the owner, boundaries, four quality decisions, TypeScript review, results and gaps. Investigate any recurring header hover timeout without replacing baselines to pass.
- [x] 3.3 With the local gateway available, run the affected `npm run browser -- browser/profile/` journeys. Confirm edits, tracked and untracked placement, save and reopen, shared review, pinned edition, gallery selection and phone behavior. Record the results against the same implementation.
- [x] 3.4 After comparing and verifying the permanent replacement, remove the temporary E export, selector option, exclusive rendering paths and registration. Retain the earlier Soft shoulders reference, its dependencies and the captured evidence. Check for stale E links, rebuild Storybook, rerun the wheel and affected profile checks and final frontend verification, reopen the permanent link and record the results. Run `openspec validate shape-shino-open-cup --strict` from the repository root.

## Implementation record

Applied in `/Users/Andrii/Code/Pet/tea-taster-shino-directional` on `codex/shino-directional`, updated by fast-forward to `460b007f`. Retained Dian Hong as the main Shino showcase and preserved the 2D infusion links. No API, model, route, backend or token changes.

### Production comparison

Compared the running E study with `organisms-profile-scene--shino-open-cup` before cleanup. [Desktop](evidence/comparison-desk.png) and [phone](evidence/comparison-phone.png) show E on the left and the shared production scene on the right. Rows show English at rest, English tilted, Ukrainian at rest and Ukrainian tilted. Matched canvas dimensions by reserving the study toolbar height. Also checked touch and mouse selection, zoom, reset and the 19 measured points. The rolled edge, empty sector, silhouette and iron marks match. For these captures the study used its original glaze from a3b330e8 to avoid applying its shadow twice after the shared shader changed. Small shading differences remain along the lip and inner wall. The mean absolute channel difference in the side-by-side captures ranged from 0.99 to 1.73 on a 0–255 scale. Production seals the floor above the underside for sparse cases and uses the native visibility test and trace overlay.

Permanent stories also include `organisms-profile-scene--shino-turning`, `organisms-profile-scene--shino-one-note` and the existing 43-point `organisms-profile-scene--kiln-freckles`. All are under Shino → 3D. The Open cup links are additional examples alongside the main entry. Component usage is documented in `frontend/src/design-system/Components.md`.

### Engineering review

- Readability. The kiln’s `body/contours.ts` owns the seam, chord intersection and height interpolation. `body/cup.ts` describes the rolled cross-section and recessed floor. The two loops returning along the inside and outside share the same ordered bearings.
- Predictability. Model coordinates remain the only source for fired marks. The mesh checks preserve exact anchors, angle wrap, opposite directions, a missing infusion and a single ground-level measurement. The rim and inner wall have no measured edges or freckle centers.
- Cohesion. The kiln owns shading, mesh and disposal. ProfileScene and WheelPreview share the original production surface. The lazy loader, camera, panel and raycast need no new public interface.
- Coupling. The runtime depends on the shared folded outlines, never on a story fixture. The story cases reuse the approved tree, camera, design-system components and localized controls.
- TypeScript. Type-only imports, named section and ring types, existing optional geometry return and typed story case keys. No new suppressions, dependencies or global state. Architecture checks reported advisory function sizes, including the continuous wall construction and indexed mesh assembly. Review these together if their winding contract changes.

### Verification and temporary story retirement

Before cleanup, architecture, strict types, lint, `verify:design` and `verify:frontend` passed. The full runs covered 807 unit tests, 855 Storybook checks, 19 unchanged boards and a production build with continuity checks. The wheel suite passed 17 checks. The focused inspections covered the original trace, occlusion, Names, recovery and the new cup camera and gallery fallbacks. The header hover timeout seen in exploration did not recur in those runs.

The dedicated loopback gateway at port 8379 ran `MOCK_OAUTH=1 BASE_URL=http://127.0.0.1:8379 npm run browser -- browser/profile/` with all 29 journeys passing. These included tracked and untracked parity through sharing, live edits, public access, saving and reopening pinned Shino, touch selection and hover playback with restoration of the fixed wheel. Chromium emulated phone input. Physical device GPU performance was not measured.

After the successful live comparison, removed the temporary E export and selector from `frontend/stories/ShinoContourPrototype/ShinoContourPrototype.stories.tsx`, its geometry and shader branches from `ridges.ts` and `surface.ts`, the exclusive `forms.ts` and the temporary original shader copy `referenceGlaze.ts`. Removed the matching entry from `frontend/stories/wheelCatalog/data/editions.ts` and `frontend/.storybook/wheels/originals.json`, with corresponding counts in `originals.spec.mjs`. Kept Soft shoulders and its supporting files. Both stories now source the same data from `frontend/stories/profile/shino.ts`.

After cleanup, the live and static indexes retain B and the permanent examples and exclude the temporary E story. Reopened the Reading pane in English and Ukrainian at 1440 × 900 and 390 × 844. Confirmed the 32 alphabetical rows, searched for Open cup, followed all three Shino 3D links, rotated and reset the 19, 15 and 3 point examples. The rebuilt wheel, glaze and aroma trace suites passed all 26 checks. Both final `npm run verify:design` and `npm run verify:frontend` passed with 807 unit tests, 854 Storybook checks and 19 visual boards. The production build and continuity checks passed. No visual baselines changed. Strict OpenSpec validation passed.
