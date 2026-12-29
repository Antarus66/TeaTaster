<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Frontend architecture

For frontend planning, implementation, refactoring and review, follow the
[frontend guide](ARCHITECTURE.md). Keep the product contracts, framework requirements,
design system and verification rules. Apply the local skills in this order.

1. [Frontend Fundamentals](../.agents/skills/frontend-fundamentals/SKILL.md) first for every frontend change.
2. [Google TypeScript Style](../.agents/skills/google-typescript-style/SKILL.md) second for TypeScript and TSX.

Record the owner, boundaries, four quality decisions, TypeScript review, checks
and gaps. Complete shared work before dependent views. Run `npm run verify:frontend`
in the frontend directory and the affected gateway journeys.

## Storybook wheel studies

Follow the [wheel catalog rules](../AGENTS.md#wheel-catalog) and
[registration guide](stories/README.md#tea-views) for wheel, profile and
evolution studies. Every exploration must be reachable by wheel name in
**Tea views → Wheel catalog**, including during design review.

## Feature flags

Read [release decisions](../docs/feature-flags.md) with `useFeatureFlag` and `FEATURE_FLAGS`
from `@/features/account` in pages and the shell. Pass a boolean prop to
other features. Use generated constants and derive key types from the
session. Update the server allowlist and regenerate instead of copying strings. Keep missing,
failed and invalidated decisions off. Preserve the session-free public pages.
Avoid browser SDKs, separate flag requests and persistent copies of decisions.
Test session transitions and both states of each gated behavior.

## API contracts

For API, serializer, schema, service or validation work, follow the
[Tea Taster API skill](../.agents/skills/tea-taster-api-types/SKILL.md).
Plan a verification task for each affected feature. From `frontend/`, run
`npm run api:generate` and `npm run api:check` against the updated development API.
Require `npm run api:test` and strict real requests through `npm run api:verify`
after regeneration during implementation and again before completion.
Record current evidence for every changed variant. Missing or failing checks block sign-off.
