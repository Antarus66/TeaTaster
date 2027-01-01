# pull-request-verification Specification

## Purpose

Reduce pull request wait time while retaining local checks and protected release evidence.

## Requirements

### Requirement: Local verification precedes pull request creation
Agents SHALL run all six groups of checks in the task worktree before creating a pull request. A failed or unavailable check SHALL block pull request creation until resolved.

#### Scenario: Check fails
- **WHEN** a local check fails
- **THEN** the agent fixes the failure and reruns the affected checks before creating the pull request

#### Scenario: Agent changes the commit
- **WHEN** the agent changes the task after the local checks
- **THEN** the agent repeats the affected checks and records the final commit and results before creating the pull request

### Requirement: GitHub checks critical operation
Pull requests and merge groups SHALL run the smoke test and both fast unit suites in parallel. The required status SHALL accept only success from all three jobs.

#### Scenario: Critical journey fails
- **WHEN** the application fails to start or the critical journey fails
- **THEN** the required pull request status fails

#### Scenario: A unit suite does not pass
- **WHEN** a frontend or backend unit job fails, skips, or stops before completion
- **THEN** the required pull request status fails

### Requirement: Protected release evidence remains valid
Protected main releases SHALL retain their independently checked jobs, artifacts, and trust controls.

#### Scenario: Main release
- **WHEN** a protected release selects a main revision
- **THEN** the release checks the existing required evidence for that revision

### Requirement: Apply ASD-STE100 to OpenSpec work
Every agent SHALL use the ASD-STE100 skill from OpenSpec Propose through archive. This includes Apply, Parallel Apply, updates, review, verification, sync and handoffs.

#### Scenario: Agent starts a proposal
- **WHEN** an agent starts OpenSpec Propose or a later phase
- **THEN** the agent reads the ASD-STE100 skill and applies it throughout the work
