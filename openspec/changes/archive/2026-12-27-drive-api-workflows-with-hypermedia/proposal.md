# Proposal

## Why

A resource API still couples the browser to the server's URL scheme when services construct targets themselves. Tea Taster needs the current representation to describe which transitions this caller may request and how to request them.

## What Changes

- Target Richardson Level 3 for the product API. Publish a documented JSON media type with named links, templates, action targets, methods, inputs and required preconditions. Preserve the v2 JSON representation for existing consumers.
- Use session discovery for guest and owner workflows. Keep anonymous public review a separate read-only entry point with no private discovery, identifiers or follow-up calls.
- Move the first-party client to server-provided controls in account, shell, tasting, tea collection, history, review and sharing. Preserve deep links, local drafts, public URLs, existing screens, controls and interaction timing.
- Prove discovery by moving action URLs in a test deployment and replaying the same browser behavior without changing the client. Exercise absent controls, stale revisions and unauthorized direct requests.

## Capabilities

### New Capabilities

- `api-hypermedia` defines representation-driven navigation and actions, including client validation and access boundaries.

### Modified Capabilities

None.

## Impact

**Wave 4 of 5.** Backend feature owners publish controls from existing policies. Frontend shared HTTP verifies controls and dispatches explicitly requested operations. Feature services own input selection and typed responses. Keep Django cookie authentication, CSRF, existing draft storage and design-system composition. Inspect current Storybook examples and run the complete backend, frontend and gateway suites.

**API verification.** Exercise both media types for account session discovery, shell wheel discovery, tea-collection lists and edits, tasting selection and saves, history filters, pagination and trash, review detail and state, and owner and public sharing. Include every negotiated error and empty response. Keep sign-in forms separate from product JSON calls. Follow the [API typing rules](../../../../.agents/skills/tea-taster-api-types/SKILL.md) and [api-types specification](../../../specs/api-types/spec.md). After regeneration and again before completion, require `npm run api:test` and strict `npm run api:verify` for each affected feature against the real candidate. Missing evidence blocks completion.

**Parallel implementation.** Requires `model-v2-api-resources` with the complete v2 operation matrix and cross-version tests passing. One integrator owns media type, relation definitions, `frontend/src/shared/http/`, validator matching and generated outputs. The same integrator owns the architecture checks for the new media type and shared readers. Verify shared dispatch first, then migrate feature adapters independently and integrate the shell last. Coordinate Czech fixture coverage with `add-czech-language` and edge tests with `harden-production-deployment` and `deploy-lightsail-neon`. [Wave 5](../2026-12-27-retire-v1-product-api/proposal.md) requires proof the new browser can operate without v1 product routes.
