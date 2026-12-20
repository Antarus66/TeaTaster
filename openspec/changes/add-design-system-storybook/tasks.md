# Tasks

Start section 1 independently. Own .storybook, base examples and initial package changes. Run frontend commands from `frontend/`. Use the [proposal](proposal.md) for scope and the [design](design.md) for integration decisions.

Complete local sections in order. A task ending in .3 publishes the output of that section only after its checks pass. Make the tested changes available to dependents. Before crossing a dependency check, confirm all tasks through each named milestone are checked in the active or archived tasks.md and the tested output is present in this checkout. If anything is missing, leave the check open and pause only this section and its dependents. Planning completion alone does not count.

Use the [read-only scheduling check](../enforce-design-system-reuse/tasks.md#read-only-scheduling-check) from the repository root to see available work across all changes. Use separate working copies for concurrent builds and isolated test data for browser journeys. Integrate the named outputs before relying on their completion flags.

## 1. Storybook setup and scripts

- [ ] 1.1 Add compatible Storybook development dependencies, lockfile, router integration and dev, build and test scripts. Verify npm ci and a minimal isolated preview launch.
- [ ] 1.2 Configure frontend/.storybook discovery outside pages, static output exclusions and separate test discovery. Verify the Next production build and Vitest do not execute stories.
- [ ] 1.3 Document the local and static commands and test an isolated disposable example without network credentials. Verify the Storybook build output stays outside source control and the Next bundle.

## 2. Themed previews, story discovery and tooling handoff

- [ ] 2.0 Verify prerequisites — `define-design-tokens` 1.3. Confirm the corresponding outputs and passing checks before continuing.
- [ ] 2.1 Apply the theme, generated CSS, locale and viewport decorators with deterministic fixtures. Verify the same example switches between English desktop and Ukrainian phone without database or draft access.
- [ ] 2.2 Add coverage checks against indexed production references and interaction and accessibility checks. Verify deliberately missing story and inaccessible control fixtures fail by name and corrected fixtures pass.
- [ ] 2.3 Publish tested story helpers, conventions and discovery patterns, remove temporary examples and wire token generation into the build scripts. Verify the standalone foundations preview and hand package.json and lockfile ownership to verification.

## 3. Core stories and coverage checks

- [ ] 3.0 Verify prerequisites — `build-atomic-components` 2.3. Confirm the corresponding outputs and passing checks before continuing.
- [ ] 3.1 Create production stories for every base export with applicable default, selected, focused, hovered, disabled, busy, error, empty and dense states. Confirm the core inventory passes the coverage check.
- [ ] 3.2 Compose the board 9 overview with actual token specimens and control examples. Verify the 1440 × 3200 composition and interaction tests for field editing, removal and menu dismissal.
- [ ] 3.3 Run npm run build-storybook and npm run test:storybook against the core inventory, serve the output with no API and verify story URLs, assets, controls, translations and production build separation.
