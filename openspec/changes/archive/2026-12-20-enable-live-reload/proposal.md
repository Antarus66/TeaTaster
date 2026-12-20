# Proposal

## Why

Local Compose runs a compiled frontend and fixed Gunicorn workers. Developers currently rebuild images to see ordinary source edits.

## What Changes

- Enable browser refresh and Python reload by default for local, GitHub callback and browser-test stacks.
- Keep the base deployment configuration independent of host source and dev servers.
- Document startup, rebuild boundaries and repeatable checks through the existing gateway.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `application-platform` gains automatic source reload in non-production Compose environments.

## Impact

Compose, frontend image stages, Nginx routing, developer documentation and smoke tests. API contracts, persisted data, shared design system and Storybook examples stay unchanged.
