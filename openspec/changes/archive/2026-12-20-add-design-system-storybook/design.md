# Publish the design system in Storybook

## Context

The Next.js Pages Router frontend uses React, TypeScript, Material UI, i18next, Vitest and Playwright. There are no Storybook scripts, configuration or stories. Scaffolding can start independently of the library.

Reference in *Tea Taster · Tasting workspace and history (1).html* — board 9 and the example states across the other 18 boards. See [the proposal](proposal.md) for scope and sequencing.

## Goals / Non-Goals

- **Goal** — Give the component library a working local catalog and coverage check while the pages are being migrated.
- **Outside this change** — Publishing to a hosted service, shipping Storybook with Next.js, or waiting for the future redesigns before starting the catalog.

## Decisions

### 1. Share the runtime

Configure frontend/.storybook with a Next.js compatible Storybook framework and locked development dependencies matching the installed React and Next versions. Use the same theme, generated CSS, fonts, icon adapters and localization resources as production. Add locale and viewport controls and a fresh isolated translation instance per preview. Use local fixture state and router stubs for navigation. Booting the production session providers would leak data or require a running API.

### 2. Make the inventory inspectable

Organize the sidebar into Foundations, Atoms, Molecules, Organisms, Templates and Pages. Use component stories with typed args and production exports. Place token specimens, the wheel palette and a full 1440 × 3200 overview in Foundations. Include each supported variant, focus and hover examples, validation, disabled, selected, loading, empty and dense states as applicable. Show both 1440 × 900 and 390 × 844. Avoid copied component markup by composing stories in the overview.

### 3. Keep coverage growing

Compare public visual exports to production component references in indexed stories, with explicit handling of aliases and nonvisual exports. The first pass covers everything exported by the library at that point. Each later change supplies its own organisms, template and screen stories. Final verification owns the full board inventory. This avoids a dependency on screens that do not exist yet.

Provide npm run storybook, npm run build-storybook and npm run test:storybook. The last runs coverage, interaction and accessibility checks with a nonzero failure exit. Keep generated output outside version control, the Next bundle, Docker context and application tests.

## Risks / Trade-offs

- **Next build discovers stories** — Keep stories outside pages, typecheck them separately as needed and run a production build.
- **Unstable snapshots** — Use pinned inputs, time zone and dates, local images and resettable state. Disable animations in comparisons.

## Migration Plan

Own package.json, package-lock.json and Storybook configuration through task 2.3, including the agreed token build hook. Then hand package edits to the verification change. Publish the initial library stories after its 2.3 handoff. Verify coverage on the base inventory in isolation while feature stories arrive in parallel. Full export coverage remains mandatory at final integration. Revert catalog config, scripts and lockfile together if the integration fails. Production components remain usable.
