# Tasks

## 1. Shared scrolls and Storybook

- [x] Apply full-width artwork and a soft bottom fade in the shared desktop scroll styles. Keep the form and tray controls at their existing content insets.
- [x] Extend the permanent Hanging scrolls story to check both illustrations against the paper edges and the fade. Compare the desktop and phone layouts in English and Ukrainian and verify live and saved tasting behavior.

## 2. Verification and cleanup

- [x] Compare the permanent story to the approved preview, review the affected visual boards and run `npm run verify:design`, `npm run build` and the relevant browser journeys.
- [x] Remove the temporary story after confirming its production replacement. Verify the permanent stories and the final catalog index.

## Verification record

- The permanent Hanging scrolls story matched the approved Ukrainian desktop screenshot pixel for pixel at 1440 × 900. Keyboard infusion switching passed in both languages. Phone checks confirmed artwork is omitted and Details can be opened.
- On the disposable app stack, both live and saved desktop routes reached the paper edges and faded to transparency. All 29 app, tracking, review, responsive and phone browser journeys passed. Removing collapsed artwork from a crowded tray left its total content height unchanged.
- Reviewed and updated visual boards 1, 4, 8, 10, 16 and 18. The final `npm run verify:design` passed with 76 unit tests, 173 Storybook tests and 19 visual boards. `npm run build` and `git diff --check` passed.
- Removed `frontend/stories/ScrollLandscapesPrototype.stories.tsx`. The refreshed catalog retains `pages-live-tasting--hanging-scrolls` and the permanent saved review stories. The approved capture is retained with this change.
