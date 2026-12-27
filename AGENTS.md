# Tea Taster agent instructions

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

## Choose UI designs before OpenSpec Propose

During Explore, use [openspec-design](.agents/skills/openspec-design/SKILL.md)
for visible UI or interaction changes. Explore may create and verify disposable
Storybook prototypes only, alongside its normal planning permissions. Require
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
