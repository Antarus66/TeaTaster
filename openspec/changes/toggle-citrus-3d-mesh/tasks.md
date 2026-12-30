## 1. Shared controls and state

- [ ] 1.1 Extend the typed CameraControls API with an optional Mesh toggle after Names and Infusions. Reuse Checkbox and the responsive right-aligned group. Add EN, UA and CS labels and typed component stories for checked, unchecked and keyboard-focused states.
- [ ] 1.2 Initialize a fresh workspace with mesh visibility false, support independent toggling and retain the choice across view switches in the same tasting. Expose the control only in Citrus 3D.

## 2. Integrate the Citrus renderer

- [ ] 2.1 Pass visibility through the projection painter to the overview surface and isolated segment mesh. Cover enabled, disabled and cleared states, consecutive layers, gaps and untracked data. Check that the isolated aroma trace, colored petals and layer contours still render.
- [ ] 2.2 Cover the real Citrus profile scene in permanent typed Storybook examples. Compare right alignment against the approved desktop and phone references with the full camera toolbar. Confirm keyboard, label and touch activation and independent Names and Infusions settings.

## 3. Verify and retire the prototype

- [ ] 3.1 Inspect affected stories with npm run storybook. Run npm run verify:design and npm run verify:frontend, then exercise the live, owner and authorized public profile journeys through the gateway. Verify selection, camera, table data, and wheel and 2D views across a toggle. Record owner, boundaries, four quality decisions, TypeScript findings, results and gaps.
- [ ] 3.2 Link the verified permanent story from Citrus under the catalog’s 3D tab. Remove the selected temporary story and its exclusive catalog references. Update catalog checks, run npm run build-storybook followed by npm run test:storybook -- wheels/, and verify search, order and the replacement link on desktop and phone. Record the permanent story ID and cleanup result.
