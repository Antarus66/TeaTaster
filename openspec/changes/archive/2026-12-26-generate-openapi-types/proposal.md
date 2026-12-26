# Proposal

## Why

Tea Taster publishes its REST contract through drf-spectacular, but frontend callers still describe requests and responses by hand. Even up-to-date TypeScript declarations cannot tell whether the JSON the server actually sent matches that contract.

## What Changes

- Generate `frontend/src/shared/types/schema.ts` and one precompiled response validator module from a single fetch of `/api/v1/schema/?format=json`. Update and compare both outputs together.
- Validate real responses centrally in `@/shared/http` using the request method, route template, response status and media type. Cover new operations automatically, including paginated requests, ignored results, empty successes and errors.
- Configure `strict` for development, tests and CI, `warn` for the initial production rollout and `off` for explicit opt-out. Report mismatches without exposing response values or private URLs.
- Check coverage against the published operations. Identify missing or weak descriptions, document verified drf-spectacular discrepancies and test every compatibility rule against valid and invalid data.
- Derive named aliases in each consuming `frontend/src/features/<feature>/types/` directory. Each feature API service that returns endpoint data must declare `Promise<ResponseAlias>` and use that same alias when requesting the data.
- Route direct reads in hooks and components through the owning feature's `services/` functions. Keep the existing transport, domain models, form state and stored drafts across all seven features.
- Add an original project skill at `.agents/skills/tea-taster-api-types/SKILL.md`. Teach service typing, runtime validation, mode selection, safe diagnostics and the [drf-spectacular troubleshooting checklist](design.md#4-teach-diagnosis-with-local-examples).
- Make passing validator unit tests and a [real endpoint check](design.md#feature-completion-gate) mandatory for each API change during implementation and in CI. A successful regeneration alone cannot complete a feature.
- Make the workflow discoverable from repository instructions and OpenSpec. Check import boundaries, skill availability and type compatibility locally. Fail pull requests on stale types or validators, incomplete coverage or failing contract tests.

## Capabilities

### New Capabilities

- `api-types` covers reproducible type and validator generation, explicit service outputs, automatic response checks, configurable validation and coverage of schema gaps.

### Modified Capabilities

- `frontend-architecture` enforces feature ownership of schema imports, explicit API service return types, shared ownership of runtime validation and skill coverage.

## Impact

Frontend tooling owns generation, pinned dependencies, both outputs and coverage checks. Shared HTTP owns validator selection and failure handling. Each feature owns its aliases, endpoint services and conversion into application state. Preserve public helper signatures, existing HTTP error handling, domain checks and design-system behavior. Reuse Storybook examples and browser journeys. Strict mode rejects malformed successful responses before callers can use them.

Django's `config` package publishes the document. The `accounts`, `collection`, `wheels`, `tastings`, `tastings/trash` and `sharing` packages under `backend/tea/features/` own its operations. Their serializers, routes, access rules, runtime behavior and compatibility references remain unchanged. Production continues to hide the schema. No separate types package, parallel service directory tree or generated runtime client is introduced.

**Parallel implementation.** No prerequisite change is known. Keep generation, adoption and enforcement together so the checks cover real callers. After agreeing on paths and commands, tooling and guidance can proceed independently. Verify both generated modules and shared HTTP behavior before migrating features.

- This change owns `frontend/verification/openapi/`, `frontend/src/shared/types/schema.ts`, `frontend/src/shared/http/` including `validation/validators.mjs`, npm metadata, feature aliases, API checks in `frontend/verification/architecture/`, the skill and its guidance links.
- `add-czech-language` owns the evolving wheel and timeline contract, locale fixtures and translations. Serialize edits to overlapping feature callers and shared models. Generate from the integrated backend and check optional Czech labels before merging.
- `deploy-lightsail-neon` owns broader workflow orchestration. Coordinate one writer for `.github/workflows/` and frontend image build settings. This change wires the API check and validation mode into the current pull-request workflow or its successor. Preserve the release image's production configuration.
- `harden-production-deployment` keeps production access policy and staging evidence. `extend-selected-wheel-segments` keeps renderer geometry. Both can proceed without changes to those surfaces.
