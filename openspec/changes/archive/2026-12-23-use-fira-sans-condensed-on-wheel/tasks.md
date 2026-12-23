# Tasks

## 1. Shared wheel typography

- [x] 1.1 Audit the target renderer’s role and state weights. Add local Fira Sans Condensed Latin and Cyrillic files, source notes and license in the design system. Verify that every required face loads in both app and offline catalog.
- [x] 1.2 Update the wheel token and its tests, regenerate CSS with `npm run tokens` and check generated files with `npm run tokens -- --check`. Update Foundations and component documentation. Verify that wordmark, heading and body roles are unchanged.
- [x] 1.3 Add rendered-font checks for category arcs, subgroups, radial and inner labels in both locales. Exercise fallback with fonts blocked and verify readable labels and unchanged geometry.

## 2. Wheel consumers

- [x] 2.1 Verify the shared renderer in guest, live, saved and public contexts. Update typed production stories and check selections, empty states, hover, keyboard focus, touch, infusion changes and read-only review behavior.
- [x] 2.2 Run `npm run storybook` and compare against B and the four design captures. Check long labels, casing, clipping, arc orientation, colors, choice IDs and selected emphasis. Record any target-branch weight differences.

## 3. Verification and cleanup

- [x] 3.1 Run `npm run verify:design`, `npm run build` and relevant mock OAuth browser journeys for wheel interaction, locale switching, saved and shared results. Review individual visual differences under the verification guide and rerun after approving intended changes.
- [x] 3.2 After successful comparison and verification, Apply checks ownership and references, removes only the temporary B story and exclusive fixtures listed in design.md, then rebuilds and checks the catalog. Confirm the temporary ID is absent, reopen permanent stories, rerun `npm run verify:design` and record results.

## Verification record

- On `codex/parallel-integration-type-r2` at base `5998e83`, kept 400 for categories and 650 for subgroups (700 face), as rendered by option B. No renderer or selection weight changes. The independent subgroup update on main remains separate.
- Checked every local Latin and Cyrillic weight in the running app and offline catalog. Chromium reported Fira Sans Condensed Medium on individual labels, ExtraBold on hover and Black on selection. Blocking wheel fonts preserved all 142 targets, paths and selections and keyboard toggling.
- At 1440 × 900 and 390 × 844 in English and Ukrainian, the permanent `pages-live-tasting--wheel-typography` screenshots matched the live B story and all four saved reference captures pixel for pixel. Verified guest, empty, single-infusion and public review stories at the same sizes and locales. Read-only wheels exposed no selectable targets.
- Reviewed visual changes on boards 1, 4, 5, 8, 9, 10, 12, 13, 16 and 18. Differences were confined to the new lettering, the Foundations specimen and permitted control rounding. The other nine boards were identical. Browser tests covered collisions at normal, hover and selected weights, arc orientation, touch, focus, switching language and infusions, historical and public access.
- Production build, 25 mock OAuth browser journeys and the full design check passed before cleanup. Repeated all six print journeys with explicit font loading before collision measurements. Verified references, checksums and retained production licenses and assets, then removed only `frontend/stories/WheelTypePrototype.stories.tsx` and `frontend/stories/WheelTypePrototype/` from this checkout.
- Final checkout `/Users/Andrii/Code/Pet/tt-type-r2/integration`. Both static and live indexes omit `pages-prototypes-wheel-type--b`. Reopened `pages-live-tasting--wheel-typography`, `pages-history--guest`, `pages-selections--empty`, `pages-review--one-infusion` and `pages-review--public` in English and Ukrainian on desktop and phone. Verified Medium, ExtraBold hover and Black selection after cleanup. Final `npm run verify:design` passed lint, types, 51 unit tests, 110 catalog checks and 19 visual boards.
