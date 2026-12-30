## 1. Shared controls and state

- [x] 1.1 Extend the typed CameraControls API with an optional Mesh toggle after Names and Infusions. Reuse Checkbox and the responsive right-aligned group. Add EN, UA and CS labels and typed component stories for checked, unchecked and keyboard-focused states.
- [x] 1.2 Initialize a fresh workspace with mesh visibility false, support independent toggling and retain the choice across view switches in the same tasting. Expose the control only in Citrus 3D.

## 2. Integrate the Citrus renderer

- [x] 2.1 Pass visibility through the projection painter to the overview surface and isolated segment mesh. Cover enabled, disabled and cleared states, consecutive layers, gaps and untracked data. Check that the isolated aroma trace, colored petals and layer contours still render.
- [x] 2.2 Cover the real Citrus profile scene in permanent typed Storybook examples. Compare right alignment against the approved desktop and phone references with the full camera toolbar. Confirm keyboard, label and touch activation and independent Names and Infusions settings.

## 3. Verify and retire the prototype

- [x] 3.1 Inspect affected stories with npm run storybook. Run npm run verify:design and npm run verify:frontend, then exercise the live, owner and authorized public profile journeys through the gateway. Verify selection, camera, table data, and wheel and 2D views across a toggle. Record owner, boundaries, four quality decisions, TypeScript findings, results and gaps.
- [x] 3.2 Link the verified permanent story from Citrus under the catalog’s 3D tab. Remove the selected temporary story and its exclusive catalog references. Update catalog checks, run npm run build-storybook followed by npm run test:storybook -- wheels/, and verify search, order and the replacement link on desktop and phone. Record the permanent story ID and cleanup result.

## Implementation evidence

- The shared CameraControls molecule owns label order, native checkbox semantics and responsive alignment. The profile controller owns the setting for one tasting identity. The Citrus painter independently gates the overview surface and isolated segment mesh.
- Readability: one named mesh control follows the existing toggle API. Predictability: a fresh workspace starts off, and changing tabs preserves the setting. Cohesion: the drawing conditions sit beside their respective paint calls. Coupling: passive profile consumers may omit the typed mesh setting. Only Citrus 3D supplies the control.
- The independent keyboard, label and touch checks compared the approved prototype with the integrated scene at 1440, 390 and 320 CSS pixels in English and Ukrainian. The right edge and order matched. A round trip through Mesh restored the original canvas pixels. The checked focused-aroma story and keyboard-focused camera story also passed in Czech.
- The Citrus six-infusion story used a retired grass ID. Using its current wheel ID restores its three missing observations and makes the existing 33-point assertion meaningful.
- The disposable Docker gateway journey passed for the live draft, saved owner review and authorized public review. It checks the default, view-specific visibility, retained setting after a tab switch, selection and recorded strengths. Renderer tests cover both mesh paths, missing layers and preserved trace geometry.
- Final checkout `/private/tmp/tea-apply-citrus-mesh`, branch `codex/apply-citrus-mesh`. Both verify:frontend and verify:design passed with 822 unit tests, 882 Storybook tests (including the 21 wheel catalog checks) and 19 visual boards. The strict Next build and continuity check passed.
- Removed `frontend/stories/CitrusMeshPrototype/CitrusMeshPrototype.stories.tsx` after the visual comparison. Reopened `templates-citrus--mesh-checkbox` from the Citrus 3D catalog search on English desktop and Ukrainian phone. The temporary ID is absent from the final index. Permanent focused coverage includes `templates-citrus--segment-mesh` and `molecules-profile-controls--citrus-mesh`.
