# Tasks

## 1. Extend the shared Shino kiln

The kiln owner can start from the existing trace resolver in main. Finish this shared design-system work before integrating the scene.

- [ ] 1.1 Feed typed, read-only consecutive pairs into the kiln. Cover zero pairs, multiple runs, changing strengths, empty numbered layers and the 20-infusion limit using the existing geometry fixtures. Verify the Almond fixture yields 1–2, 2–3 and 3–4.
- [ ] 1.2 Implement the approved exterior iron seam in the production glaze. Verify actual freckles remain distinct and the trace follows narrowed and bulging sections. Compare front and rear renders against [the selected reference](design.md#context), including an identical rear view with the fully hidden seam on and off.
- [ ] 1.3 Update cached rendering and disposal. Test clearing and switching aromas at the same camera pose, live rescoring, removal, and renderer recovery. Verify camera movement reuses the material.

## 2. Integrate the existing inspection controls

After group 1, the profile owner connects the material to the scene and coordinates changes to the common painter. Other wheel renderers continue using their existing trace paths.

- [ ] 2.1 Route selected Shino 3D pairs to the kiln exactly once. Exercise table, selector, visible freckle, single cell, infusion and All in production-component tests. Verify the overhead profile, untracked data, isolated points and non-Shino traces retain their current behavior.
- [ ] 2.2 Extend typed production Storybook coverage for the Shino scene and affected live/review compositions. Update the component and story guides. Use the real theme and deterministic fixture to compare selected/cleared, gap, empty and recovery states, label visibility, focus, rotation and zoom on desktop and phone in English and Ukrainian.
- [ ] 2.3 Exercise live edits, save/reload and authorized shared review through the relevant gateway journeys in `frontend/browser/profile/` and `frontend/browser/tasting/`. Verify pinned measurements, keyboard and touch inspection, and that tracing itself does not mutate the tasting.

## 3. Verify and replace the temporary story

After group 2, one owner verifies parity and handles the Shino 3D catalog entry.

- [ ] 3.1 From `frontend/`, run `npm run storybook`, `npm run verify:design`, `npm run verify:frontend` and the affected gateway journeys. Record comparison captures, story IDs, tested locales and widths, TypeScript and architecture review, and remaining gaps. Review visual differences against the approved A captures.
- [ ] 3.2 Link the verified permanent destination from Shino → 3D before retiring the temporary one. Check references, remove only the four exclusive study files listed in the design, and update the catalog and continuity expectations. Rebuild Storybook and run `npm run test:storybook -- wheels/`. Verify the permanent link, search and rotation on desktop and phone, then rerun the frontend checks and record the results.
