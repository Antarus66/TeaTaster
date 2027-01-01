# Proposal

## Why

Pull requests wait for six extensive GitHub jobs. Agents can run detailed checks in their worktrees before creating a pull request.

## What Changes

- Retain a fast GitHub check for application startup and a critical user journey.
- Require agents to run applicable detailed checks locally before creating a pull request.
- Require agents to use ASD-STE100 from OpenSpec Propose through Apply, Parallel Apply, verification, and archive.
- Preserve the existing protected main release evidence and security controls.

## Capabilities

### New Capabilities

- `pull-request-verification`: Local preflight and critical GitHub pull request checks.

### Modified Capabilities

None.

## Impact

This change owns the pull request workflow, local verification procedure, agent rules, and workflow tests. The production release consumes the existing protected main workflow and its named jobs. Preserve that contract. The active `prepare-first-production-release`, `deploy-lightsail-neon`, and `harden-production-deployment` changes may touch release controls. Coordinate shared edits with their owners.

**Parallel implementation.** One coordinator owns the workflow, required status, and release integration. A separate packet may prepare local verification documentation after the workflow contract is fixed. Serialize edits to `AGENTS.md` and the workflow. No hard prerequisite is known.
