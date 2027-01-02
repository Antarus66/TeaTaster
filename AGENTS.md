# Tea Taster agent instructions

## Branches, worktrees and pull requests

1. Give each task its own Git branch and separate worktree before making any
   changes. Do task work in its worktree and preserve other tasks' branches
   and worktrees.
2. Complete [local pull request verification](docs/local-pr-verification.md) in
   the task worktree before creating a pull request. Commit the task changes
   before the final checks. Record the commit and check results. Fix failures
   and rerun affected checks. Missing checks block pull request creation.
   Push the checked commit. Open a separate pull request against `main` for each task.
   Keep a pull request with an OpenSpec proposal open until you apply, check
   and archive the change. Resolve conflicts. Merge only after all required
   checks pass and all required approvals arrive.
3. Immediately after GitHub confirms a pull request has merged into `main`, run
   `python3 testing/deployment/post_merge.py --main <main-checkout> --worktree <task-worktree> --pr <number>`
   from the task worktree. The command verifies the GitHub merge, runs
   `git pull --ff-only origin main` in the local `main` checkout and verifies
   `git merge-base --is-ancestor <merge-sha> HEAD`. It then removes the merged
   task worktree and its local and remote branch if they are safe to remove.
   Do this before reporting completion or starting another task. Preserve local
   edits and other tasks. If any step is blocked, report the exact reason and
   retained paths or branches; do not force or bypass the checks.
4. Include the pull request link, verification results, local `main` status and
   task cleanup status in the handoff.

## Design system first

These rules apply across the repository to every user-visible UI change, including
small fixes, copy, interaction states, overlays and responsive layouts.

1. **Start in the design system.** Inspect the [component API](frontend/src/design-system/Components.md),
   [tokens](frontend/src/design-system/tokens/README.md) and existing Storybook examples.
   Reuse the smallest suitable component or composition. When a token, control,
   variant or shared behavior is missing, implement it in `frontend/src/design-system/`
   before using it in a feature. Compose atoms into molecules, organisms and templates.
2. **Keep styling shared.** Use semantic tokens and the shared theme for interface
   colors, fonts, spacing and states. Avoid page-specific copies, hardcoded theme
   values and direct vendor controls outside the system. Keep route-specific layout
   and data handling in the feature. Preserve versioned wheel and flavor colors.
   After editing token definitions, run `npm run tokens` and include the generated CSS.
3. **Keep Storybook in sync in the same change.** Add or update a typed
   `*.stories.tsx` example for every new or changed visual component, variant or
   state. Update the Foundations overview for token changes and the affected
   composition or page stories for screen changes. Use production components,
   the real theme and deterministic local fixtures. If an existing story already
   renders the exact change, verify it and name it in the handoff. Remove obsolete
   examples when removing UI. Cover applicable interactions, focus, errors,
   empty states, desktop and phone layouts, and English and Ukrainian text.
4. **Verify before completion.** From `frontend/`, inspect the affected stories
   with `npm run storybook` and run `npm run verify:design`. Run the relevant
   browser journeys for integrated behavior. Follow the [verification guide](frontend/verification/README.md)
   when reviewing visual differences. Never replace baselines solely to pass tests.
   Report the stories checked, results and any gaps. UI work is incomplete until
   Storybook reflects it.

For OpenSpec changes, include design system reuse or extension, [Storybook coverage](frontend/stories/README.md)
and verification in the plan and acceptance criteria. Keep shared component work
ahead of dependent screen changes, including when work runs in parallel.

## Wheel catalog

Use **Tea views → Wheel catalog → Reading pane** as the single Storybook index
for wheel, 2D taste profile and 3D evolution explorations. Follow the
[catalog guide](frontend/stories/README.md#tea-views) for files and fixtures.

1. Put exploration stories under `Tea views/<Topic>` and link every option from
   the catalog in the same change. Keep implemented circles under
   `Organisms/Aroma circle`, production screens under `Pages` and unrelated
   interface studies under `Pages/Prototypes`.
2. Use one row per distinct wheel design, sorted alphabetically by its display
   name. Give Tea garden and Porcelain separate rows. Group treatments such as
   Painted petals under Shino. Show variation names in the row and make them
   searchable. Keep review letters, collections and modes out of the row key.
3. Link each version under every applicable **Wheel**, **2D** or **3D** tab.
   For a shared study, link it from each supported wheel. Preserve story IDs,
   locale and arguments so links open the intended wheel, mode and version.
4. Keep reviewed studies and archives discoverable. When retiring a disposable
   option, remove only its links and exclusive assets. Link a verified permanent
   replacement from the same row before retiring the chosen prototype.
5. Update [catalog checks](frontend/.storybook/wheels/) with the change. From
   `frontend/`, run `npm run build-storybook` then `npm run test:storybook -- wheels/`.
   Check the alphabetical list, search and direct links on desktop and phone.
   Report the catalog link, wheel names, modes checked and any gaps.

## OpenSpec writing

Every agent must read [ASD-STE100](.agents/skills/asd-ste100/SKILL.md)
before starting OpenSpec Propose or any later phase. Apply the skill to all
agent work from Propose through archive. This includes Apply, Parallel Apply,
updates, verification, review, sync, instructions, artifacts and handoffs.

## Choose UI designs before OpenSpec Propose

During Explore, use [openspec-design](.agents/skills/openspec-design/SKILL.md)
for visible UI or interaction changes. Explore may also create and verify
disposable Storybook prototypes and register them in the [wheel catalog](#wheel-catalog).
Limit
registration edits to the relevant catalog data, local previews and checks. Require
the user's explicit choice of a rendered option before starting Propose or
scaffolding a UI change, including direct proposal requests. Propose only the
chosen design. Changes without UI impact follow the usual OpenSpec flow.

## Backend changes

Follow [backend instructions](backend/AGENTS.md) for backend code, callers and checks.
Read the [backend architecture](openspec/architecture.md#backend-architecture) before planning.
Run `python3 testing/backend/verify.py` from the repository root.
Apply both sets of rules when a change also affects the interface.

## Frontend architecture

For frontend planning, implementation, refactoring and review, follow the
[frontend guide](frontend/ARCHITECTURE.md). Keep the product contracts, framework requirements,
design system and verification rules. Apply the local skills in this order.

1. [Frontend Fundamentals](.agents/skills/frontend-fundamentals/SKILL.md) first for every frontend change.
2. [Google TypeScript Style](.agents/skills/google-typescript-style/SKILL.md) second for TypeScript and TSX.

Record the owner, boundaries, four quality decisions, TypeScript review, checks
and gaps. Complete shared work before dependent views. Run `npm run verify:frontend`
in the frontend directory and the affected gateway journeys.

## Feature flags

Follow the [feature flag guide](docs/feature-flags.md) and
[specification](openspec/specs/feature-flags/spec.md). Keep vendor code in
the Django provider factory. Declare keys in [flag_keys.py](backend/config/flag_keys.py).
Publish browser keys via `BROWSER_FLAGS` and regenerate the shared `FEATURE_FLAGS`
constants with the API types and validators.
Only publish reviewed boolean decisions through the account session. Use
`useFeatureFlag` in React and keep the existing behavior when a decision is
unavailable. Keep authorization, consent and entitlements independent of flags.
For a new browser flag, update the API contract and check both states through
the gateway. Cover any visible states in the design system and Storybook.

## API contracts

For API, serializer, schema, service or validation work, follow the
[Tea Taster API skill](.agents/skills/tea-taster-api-types/SKILL.md).
Plan a verification task for each affected feature. From `frontend/`, run
`npm run api:generate` and `npm run api:check` against the updated development API.
Require `npm run api:test` and strict real requests through `npm run api:verify`
after regeneration during implementation and again before completion.
Record current evidence for every changed variant. Missing or failing checks block sign-off.
