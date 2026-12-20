# Design

## Context

The default override links to compose.github.yaml. Explicit test startup bypasses it and uses a mock WSGI entry point. Both share the Nginx gateway.

## Goals / Non-Goals

Support ordinary source edits at the same origin. Dependency changes and migrations remain explicit. No data subscriptions or UI changes.

## Decisions

- Share development settings via Compose extends in both overlays. Keep the base image defaults independent of DEBUG to prevent accidental deployment of watchers.
- Run Next dev from a dedicated stage with image dependencies and container-local output. Mount source directories read-only to avoid exposing host dependencies or rewriting local generated files. Forward upgrade requests at Nginx to keep one browser origin.
- Use Gunicorn reload with mounted Python packages to preserve both WSGI entry points. Keep migrations and database lifecycle intact.
- Reuse existing design system and Storybook coverage unchanged. Verify runtime behavior with temporary edits and existing browser journeys.

## Risks / Trade-offs

Docker file events can be unreliable. Verify actual edits and use polling where necessary. Cold development compilation may need longer test timeouts.

## Migration Plan

Rebuild the local stack once and verify readiness. Revert to base-only Compose with a rebuild while retaining the database volume.
