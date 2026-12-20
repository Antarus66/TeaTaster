# Proposal

## Why

The current image runs only Next.js. The planned data model needs a reproducible Python and PostgreSQL environment shared by the app and tests.

## What Changes

- **BREAKING** Move the web project to frontend/ and add backend/ in the same repository.
- Start all services through Docker Compose and persist PostgreSQL across restarts.
- Expose DRF with OpenAPI, Swagger UI and ReDoc.

## Capabilities

### New Capabilities

- `application-platform` — A portable development stack and discoverable REST API.

### Modified Capabilities

None.

## Impact

Build contexts, local commands, configuration, CI, Django migrations and service routing.

Depends on [modernize-frontend](../2026-12-20-modernize-frontend/proposal.md). See the [architecture](../../../architecture.md).
