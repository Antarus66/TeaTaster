# Design

## Context

See the [proposal](proposal.md) and [behavior contract](specs/tasting-profiles/spec.md). In the planning base `e95d0e04`, `ProfileWorkspace` shares a controller between the scene and panel. The controller starts with one pair of enabled switches. `ProfileScene` only passes them to `CameraControls` in 3D. Supplying them today also adds a rotation hint and displaces the 2D summary. The existing 3D markers depend on height, which collapses in the overhead view.

### Selected design

The reference images document the original column layout. The current 2D bar has only the Infusions checkbox when tracking is enabled. Names remain visible. Entry from Full wheel shows all infusions in either projection.

**A · Side column with All above, revision 1** is export `A` in [Tea views / Profile geometry](http://127.0.0.1:6068/?path=/story/tea-views-profile-geometry--a), ID `tea-views-profile-geometry--a`. The user selected this rendering and confirmed that choices last only for the open tasting.

| Reference | What to compare |
| --- | --- |
| [Desktop EN](references/desktop-en.png) · [Desktop UA](references/desktop-ua.png) | 1440 × 900. Spring Mist on Shino with infusion 3 isolated. The column sits between the plot and scroll. Zoom and reset stay left, the summary stays central and the two checkboxes sit right. |
| [Phone EN](references/phone-en.png) · [Phone UA](references/phone-ua.png) | 390 × 844. Keep the column beside the disk. Move the panel below, hide the duplicate bar summary and retain both labels. |
| [Compact UA](references/small-ua.png) | 320 × 680. Use compact spacing and reserve the right edge for the column. |
| [All on desktop](references/desktop-en-all.png) · [All on phone](references/phone-en-all.png) | Names enabled, no active number, all measured marks visible, column All disabled. |

The source checkout is the sibling `../tea-taster` at `835fe30b` plus local Storybook edits. Under `frontend/stories/ProfileGeometryPrototype/`, the selected files are `ProfileGeometry.stories.tsx`, `InfusionChoices.tsx` and `ProfileGeometry.module.css`. The only study links are the nine **Profile geometry · Side column** 2D variants in `frontend/stories/wheelCatalog/data/editions.ts` with matching checks in `frontend/.storybook/wheels/originals.{json,spec.mjs}`. These local files and links are absent from this clean planning base. The images above preserve the approved rendering independently. The study uses shared `cupSamples` and `editionSample` fixtures, a read-only wheel and in-memory settings. The review alternatives have been pruned.

## Goals / Non-Goals

Preserve one inspection across the scene, table, infusion list and tower. Change only the 2D controls and label visibility. Keep Full wheel editing, passive previews, historical drawings, public permissions, existing 3D markers and camera gestures intact. Exclude new preferences in accounts, browser storage, draft data, URLs and APIs.

## Decisions

### 1. Keep separate display settings and one selection

Keep both pairs in the identity-scoped inspection owned by `src/shared/models/profile/interaction.ts` and `src/design-system/profile/useProfileController.ts` under `frontend/`. Use an explicit read-only pair of booleans per projected view, keyed by `'profile' | 'tower'`. Keep the resolved `ProfileState.names` and `infusions` booleans for existing scene consumers and fixtures. Derive those fields for the active view. Accept Names events only in 3D. Route Infusions events to the active view. Preserve the stored pairs when switching tabs, rebuilding translated data, reconciling valid selections or returning to Full wheel. Reset at a new workspace identity or mount. A single shared pair would let a tower choice override the first 2D entry. No persistence effect is needed.

Reuse the controller's existing `select` event and `Selection` union. A group button sends its actual number. All sends the existing all selection. Do not duplicate the active number in component state. An active cell indicates its number, an aroma highlights its contributing groups, and a repeated group clears the filter. All clears the inspection while retaining the last explicit live number for the existing return path. Keep pending-save guards, review filtering and automatic recovery intact. Confirm these transitions in controller tests before integrating the scene.

### 2. Compose shared controls before changing screens

Extend `CameraControls` with an explicit plan presentation so that supplying toggles never implies rotation in 2D. Preserve its existing tower and summary-only callers. Reuse `Checkbox`, the shared zoom actions, `cameraLabels` and semantic tokens. Use the existing localized Names, Infusions, All, infusion number and levels strings. Document the typed props and both states in the component API and control stories.

Compose a controlled group beside the plot from `ProfileNumber` in its level variant and the shared `Button`. Keep the existing panel All. Derive ascending group numbers from recorded groups with choices, independently of the current trace. Reflect selection and disabled state via accessible controls. Hide the whole group with Infusions off or no recorded numbers. Omit the Infusions toggle when untracked. An inner-only selection keeps the existing empty drawing and real group navigation. Keep focus visible and reveal the current number inside the column without scrolling the page or stealing focus from the panel.

### 3. Reserve width without changing measured geometry

Use a dedicated column in the 2D scene above the camera bar. Reserve one target width alongside the plot, center short lists vertically and allow long lists to scroll. Fit the complete drawing into the remaining region using the existing stage measurement and projection. Keep the canvas, disk, hints and hit testing on that same frame. Reusing the tower's projected heights would stack numbers on top of each other. Keep 3D slot placement and Full wheel sizing unchanged. Hide inactive controls during motion and respect reduced motion and unavailable renderers.

Keep both the 2D rim labels and painted name annotations visible regardless of the 3D Names setting. Preserve scale markings, pigments, available label data and inspection hints. The stable wheel coordinates contract retains every pinned label even when its visual display is off. Avoid a blanket SVG text rule from the study, which could hide scale markings. Check Cloudy Mountains crest labels, Citrus and the illustrated rims explicitly.

### 4. Frontend review and integration

- **Readability.** Name plan and tower settings explicitly. Keep column eligibility, group selection and camera layout separate.
- **Predictability.** Use typed view and selection unions, pure projection of state and named callbacks. A toggle never dispatches a selection or draft write.
- **Cohesion.** Colocate component examples and tests with the shared controls. Keep the scene layout with the scene and the open-tasting lifetime with the controller.
- **Coupling.** Live tasting, review and sharing consume the shared workspace. Keep their adapters and access checks unchanged. The public TypeScript contract continues to supply resolved booleans, with no unsafe casts or new external fields.

Controller tests and isolated control stories can run independently. Integrate after both pass. Coordinate shared scene and catalog edits with the changes listed in the proposal. Use permanent controls, scene and workspace stories plus live, saved and shared page coverage. Register a production 2D example per wheel in the existing catalog rows, retaining the pinned style and current locale.

## Risks / Trade-offs

- Less drawing width on phones → compare the reference sizes and verify long lists, zoomed targets and localized controls.
- A hidden column could be mistaken for a cleared filter → keep the panel's selection, summary and All available independently.
- Prototype files may exist only in the source checkout → use the attached references, check ownership and avoid bulk deletions or changes to another worktree. Record any cleanup that must wait for the source owner.

## Migration Plan

Ship the shared frontend changes together after parity checks. No data migration is required. Reverting the frontend change restores the prior camera bar and inspection defaults. Preserve the reference captures when retiring the temporary study.
