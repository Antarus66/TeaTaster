# Design

## Context

Only the frontend Dockerfile exists. Local commands and imports assume the repository root. See the [proposal](proposal.md) and [behavior contract](specs/application-platform/spec.md).

## Goals / Non-Goals

**Goals**

Provide one portable Compose project with consistent HTTP paths and database semantics.

**Non-Goals**

Hosting provider and production orchestration are deferred.

## Decisions

1. Move the complete web build context into frontend/ including dev tooling and seed inputs. Keep openspec/ at the root. Give backend/ a pinned Python environment for Django, DRF, PostgreSQL driver and drf-spectacular. Use PostgreSQL for tests and runtime to exercise identical transaction behavior.

2. Use a single public origin with a Compose gateway routing /api/v1/, /admin/ and Django static assets to Django and other paths to Next. Keep /api/auth/ routed to Next until the next change. Separate browser and container addresses avoid exposing internal DNS to clients. Use a health-checked database, a one-shot migration service and a named volume. Serve schema and both documentation views from DRF.

## Risks / Trade-offs

A startup race can expose an unmigrated API → gate startup on migration success and check database readiness. Build context changes can include secrets → relocate ignore rules and supply secrets only through runtime configuration.

## Migration Plan

Verify a clean volume and a restart with persisted data. Update local instructions alongside the move. Revert build contexts and routing as a unit and retain database volumes.
