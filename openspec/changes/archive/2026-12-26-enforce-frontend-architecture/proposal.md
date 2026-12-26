# Proposal

## Why

Tea Taster stores each feature's routes, components, models, stories and tests in different directories.
The tools depend on these paths.

After a file move, the tools can silently skip tests or stories.
The local application can also stop reloading automatically.
The build can still pass.

## What Changes

### Phase 1 — Enforce the frontend architecture

Complete this phase before you move any production files.

1. Write one guide to the frontend architecture.
2. Link the agent instructions and OpenSpec instructions to the guide.
3. Run the same architecture checks locally and on each pull request.
4. Show that the checks detect violations in the current code.
5. Record existing exceptions, application behavior and test coverage as the baseline.

The checks must enforce these rules.

- Each source file has a clear owner.
- Other modules use the owner's public entry points.
- Dependencies follow the direction that the guide specifies.
- Store each single-file component directly in its parent directory.
- Give a component its own directory when it has dedicated files.
- Use absolute paths for local imports.
- Separate each `if` statement and loop from adjacent statements with one blank line.
- Use named callbacks in JSX. Review markup above 100 lines and extract focused subcomponents.
- Limit global CSS to document defaults, tokens, fonts and the page background. Scope view styles with CSS Modules.
- Files and directories meet the limits in the guide.

### Phase 2 — Restructure the entire frontend

Keep the Pages Router.
Organize the application code under `frontend/src/` by feature.
The six features are account, tea collection, tasting, history, review and sharing.

1. Extract the shared contracts, infrastructure and design system elements first.
2. Move one feature at a time. Start with history.
3. Review each change for readability, predictability, cohesion and coupling.
4. Check the TypeScript contracts.
5. Record the evidence for each decision.
6. Remove all temporary exceptions for the migration.

### Skill priority for both phases

Follow explicit project requirements and established framework conventions in both phases.

1. Use [Frontend Fundamentals](../../../../.agents/skills/frontend-fundamentals/SKILL.md) as the primary guide when you plan, implement, refactor or review frontend code.
2. Use [Google TypeScript Style](../../../../.agents/skills/google-typescript-style/SKILL.md) as the secondary guide for TypeScript and TSX.

### Check that behavior stays the same

Keep all existing specifications in force.
Preserve the URLs, interactions, translations, appearance and accessibility of the application.
Preserve the API contracts, browser storage and deployment behavior.

Compare the results before and after the migration.
Use the same tests, Storybook cases, 19 visual boards and end-to-end user journeys.
Keep the work open if a check is missing or a difference has no explanation.

## Capabilities

### New Capabilities

- `frontend-architecture` defines who owns each source file, which skill takes priority and what evidence a review requires.
  It specifies how the checks report violations and detect gaps in coverage after file moves.

### Changes to Existing Capabilities

All existing requirements stay the same.

## Impact

### Scope

The frontend owner manages these parts of the project.

- The `frontend/` directory.
- The frontend instructions in `AGENTS.md` and `frontend/AGENTS.md`.
- The frontend rules in `openspec/config.yaml`.
- The continuous integration job that checks the frontend architecture.
- The web mounts for development in `compose.override.yml`.
- The affected paths in documentation and tests.

Reuse the current design system, token values, public visual exports and production Storybook cases.
Keep the user interface, interactions, router and backend code unchanged.
This proposal excludes schema migrations and deployment.

### Parallel implementation

Both phases belong to one OpenSpec change.
The frontend migration started from `main` at `e902b86`.
The backend design changes reached `main` at `ae94789`.
Compare both frontend versions with that backend before integration.
See the [comparison](verification.md#comparison-with-the-updated-backend).

1. Create one frontend worktree from a recorded revision of `main`.
2. Include this plan and both local skills in the worktree.
3. Test the current frontend against the backend from that revision.
4. Repeat the same tests after the frontend refactor.
5. Check the final revision against the [worktree plan](design.md#6-frontend-worktree-and-integration).

Preserve the backend rules in `AGENTS.md` and `openspec/config.yaml`.
Follow the [backend instructions](../../../../backend/AGENTS.md) for all API callers.
Run `python3 testing/backend/verify.py` from the repository root before and after the refactor.
Stop integration if a required check cannot run or an API contract differs.

### Backend contracts

The frontend uses the existing HTTP API of the Django application `tea`.
The [backend architecture](../../../architecture.md#backend-architecture) defines each package under `backend/tea/features/`.

| Frontend caller | Backend owner | Behavior to preserve |
| --- | --- | --- |
| Account | `accounts` | Sign-in callbacks, sessions, CSRF and logout |
| Tea collection and inline tea form | `collection` | Owner access, tea fields and archive status |
| Wheel and profile views | `wheels` | Published versions and historical snapshots |
| Tasting, history and review | `tastings` | Save retries, filters, pagination and corrections |
| History and review | `tastings/trash` | Trash, restore, purge limits and link revocation |
| Sharing and public review | `sharing` | Consent, grant revisions and public fields |

### Coordinate with other changes

- `extend-selected-wheel-segments` owns the behavior of selected wheel sectors.
  Coordinate the move of `AromaCircle`, its stories and its test assertions with that owner.
- `harden-production-deployment` owns deployment policy and external staging checks.
  Coordinate edits to `README.md` and `testing/deployment/privacy.cjs` with that owner.
  Only one owner may edit the shared paths at a time.

Leave both plans and their staging work unchanged.
