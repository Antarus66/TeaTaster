# Pull request verification

## Purpose

Reduce pull request wait time while retaining local checks and protected release evidence.

## ADDED Requirements

### Requirement: Local verification precedes pull request creation
Agents SHALL run all applicable detailed checks in the task worktree before creating a pull request. A failed or unavailable check SHALL block pull request creation until resolved.

#### Scenario: Check fails
- **WHEN** an applicable local check fails
- **THEN** the agent fixes the failure and reruns the affected checks before creating the pull request

### Requirement: GitHub verifies critical operation
Pull requests SHALL pass a short GitHub check that starts the application and exercises a critical user journey.

#### Scenario: Critical journey fails
- **WHEN** the application fails to start or the critical journey fails
- **THEN** the required pull request status fails

### Requirement: Protected release evidence remains valid
Protected main releases SHALL retain their independently verified jobs, artifacts, and trust controls.

#### Scenario: Main release
- **WHEN** a protected release selects a main revision
- **THEN** the release verifies the existing required evidence for that revision

### Requirement: Apply ASD-STE100 to OpenSpec work
Agents SHALL use the ASD-STE100 skill for OpenSpec Propose, Apply, Parallel Apply, verification, and archive work.

#### Scenario: Agent starts a proposal
- **WHEN** an agent starts OpenSpec Propose or a later phase
- **THEN** the agent reads and applies the ASD-STE100 skill to its instructions and artifacts
