# Tasks

## 1. Separate display settings in the profile controller

This group owns the inspection model and controller. It can run alongside group 2 using the existing resolved state and selection events.

- [x] 1.1 Model independent 2D and 3D choices in the open inspection. Extend controller tests for entry through either projection, both toggle orders, Full wheel round trips, locale changes, refreshed data, identity changes and reopening. Verify 2D starts off/on and 3D on/on with no durable writes.
- [x] 1.2 Test group, aroma, cell, repeated group and All transitions. Verify shared panel state, the last explicit live number, unchanged draft data, pending-save protection and review filter behavior, including a removed group.
- [x] 1.3 Document the open-tasting lifetime in the profile interaction guide and verify no route or storage contract changes. Run the focused controller tests and frontend typecheck.

## 2. Build the shared controls

This group owns camera and number controls, their styles, component documentation and isolated Storybook examples. It has no dependency on group 1.

- [x] 2.1 Extend the typed camera bar for a 2D summary with right-aligned Names and Infusions. Reuse shared checkboxes, translations, zoom actions and semantic tokens. Verify keyboard focus and the absence of 3D rotation guidance in plan stories while retaining tower behavior.
- [x] 2.2 Compose the controlled side column with All first and existing number buttons. Test disabled All, active and highlighted states, click and keyboard callbacks, sparse and 20-number lists, empty and untracked inputs, scrolling and focus visibility.
- [x] 2.3 Update the component API and typed control stories for both widths and localized labels. Inspect English and Ukrainian in Storybook, check Czech fit and run component tests before scene integration.

## 3. Connect the shared 2D scene

Wait for groups 1 and 2. This group owns ProfileScene, the 2D label rendering paths and their tests. Serialize edits to shared scene files with any concurrent Sea of mist changes.

- [x] 3.1 Connect the column and switches to the shared selection and view settings. Check the table, Infusions tab, number, cell, trace, panel All and column All remain synchronized. Test that hiding the column removes its focus targets without changing selection.
- [x] 3.2 Reserve the column width and fit the disk, drawing, hints and pointer targets together. Test zoom and reset, resize, 320 px layout, touch, keyboard, reduced motion, interrupted transitions, unavailable canvas and long lists. Verify the panel remains accessible and Full wheel sizing is unchanged.
- [x] 3.3 Apply Names to printed and painted 2D labels across the nine designs. Verify pinned positions, scale marks, color, point inspection and panel text with labels hidden and restored. Check 3D controls, passive previews and historical drawings for regressions.

## 4. Verify the selected design in context

After group 3, coordinate shared stories and catalog files with other wheel work. Keep the approved study available until the replacement passes.

- [x] 4.1 Add permanent typed scene, workspace, live, saved and public stories with deterministic fixtures. Exercise first entry, all four checkbox combinations, All, one group, trace, gaps, untracked, empty and 20 infusions. Compare the Shino Spring Mist examples against the [revision 1 references](design.md#selected-design) at the listed sizes and languages. Record differences and review any baseline change.
- [x] 4.2 Link verified permanent 2D examples from the existing rows for Citrus, Cloudy Mountains, Glazed Cup, Ink currents, Lotus folio, Mountain fan, Ripple pools, Shino and Tea Room. Update catalog checks and story documentation. Verify order, search, locale, pinned arguments and direct links on desktop and phone using the Reading pane.
- [x] 4.3 Extend and run live, owner and public profile journeys through the isolated test gateway. Check reopening, permissions, tracking off, pending saves and 3D independence. Confirm no display setting changes persisted data or triggers an API write.
- [x] 4.4 From frontend run `npm run storybook`, `npm run build-storybook`, `npm run test:storybook -- wheels/`, `npm run verify:design` and `npm run verify:frontend`. Record story IDs, comparisons, checks, ownership, readability, predictability, cohesion, coupling, TypeScript decisions and gaps. Run strict OpenSpec validation.
- [ ] 4.5 As the final Apply step, verify the permanent destinations before removing only the selected temporary files and links listed in the design where present and owned. Preserve unrelated work and coordinate any outstanding cleanup with the source checkout owner. Rebuild and recheck catalog links, design, frontend and affected gateway journeys. Record the final index, results and any deferred cleanup.
