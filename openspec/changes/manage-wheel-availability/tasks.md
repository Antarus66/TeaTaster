# Tasks

## 1. Server and contract

- [x] 1.1 Wheels owns the enabled state, sample visibility, migration, current read, publication and default lock. Test preservation, concurrency, retries and invalid choices.
- [ ] 1.2 Regenerate and check contract types and validators against the development gateway. Check current and pinned responses with independent cases, api:test and strict api:verify after generation and again at completion.

## 2. Shared controls and views

- [x] 2.1 Build the shared immediate switch and wheel list before mounting them. Support accessible feedback, keyboard, phone and localized permanent stories. Filter both gallery and sample sheet.
- [x] 2.2 Mount the production screen through Django admin. Enforce existing site access and CSRF on reads and writes, including direct submissions. Verify the admin link, assets, count, default and persistence through the gateway.
- [x] 2.3 Refresh available choices in tasting without changing the selected edition. Verify stale options, offline work, flag states and pinned save and review behavior.

## 3. Verification

- [ ] 3.1 Run backend checks, frontend architecture and design verification, gateway journeys and strict API checks. Record ownership, review findings, checks and limitations.
- [ ] 3.2 Compare the permanent Storybook and gateway controls against A. Remove only the selected disposable study after successful verification. Recheck both catalogs and the final source and record results.

## Comparison and cleanup

In `/Users/Andrii/Code/Pet/tea-wheel-d28/integration`, the permanent
Desktop story matched A revision 1 in all six decoded screenshots at
1440 × 900 and 390 × 844 in English, Ukrainian and Czech. Axe found no
WCAG 2.0 or 2.1 A/AA violations in these checks. Keyboard switching,
default protection, sample restrictions and layout passed. The protected
[real page](visuals/administrator.png) shows all six initially enabled
and has a working return link. The approved samples show four enabled.

Before cleanup, verify:design passed code, 442 unit tests and 423 catalog
checks. The intermittent desktop form raster on boards 1 and 18 matched
preserved pre-change captures. All 19 boards passed together on a fresh
comparison with four workers. No reference or threshold changed. The
gateway passed 140 journeys with the flag off, the expanded availability
journey and 12 wheel journeys with the flag on.

The three disposable sources matched commit `63cd2c6` and had no other
consumers. Removed `frontend/stories/WheelAvailabilityPrototype.stories.tsx`,
`frontend/stories/WheelAvailabilityPrototype/labels.ts` and
`frontend/stories/WheelAvailabilityPrototype/study.module.css`.
The permanent components, approved screenshots and other studies remain.
