# Proposal

## Why

Pull requests wait for six extensive GitHub jobs. Agents can run detailed checks in their worktrees before creating a pull request.

## What Changes

- Retain a fast GitHub check for application startup and a critical user journey.
- Require agents to run all six groups of checks locally before creating a pull request.
- Require agents to use ASD-STE100 from OpenSpec Propose through Apply, Parallel Apply, updates, review, verification, sync and archive.
- Preserve the existing protected main release evidence and security controls.

## Capabilities

### New Capabilities

- `pull-request-verification`: Local preflight and critical GitHub pull request checks.

## Impact

The coordinator owns the pull request workflow and the CI policy tests.
A separate agent prepares the local procedure and the agent rules after the job inventory is complete.
The coordinator integrates both parts in one pull request.
The production owner retains the release controls and reviews the new workflow hash before activation.
