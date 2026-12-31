# one-click-production-release Specification

## Purpose

Release the protected main build through one owner-initiated run while retaining production verification and admission controls.

## Requirements

### Requirement: Owner dispatch authorizes conditional publication

A fresh manual `Deploy production` run from the repository owner on protected main SHALL authorize private preparation and conditional publication of the exact dispatch revision. Release SHALL require the production release switch, trusted workflow pins, CI and unexpired artifacts for that revision, and all existing production checks.

#### Scenario: Main is ready to release

- **WHEN** the owner runs the default release operation on main and the required CI, private evidence, recovery and admission checks pass
- **THEN** the run SHALL prepare that build privately and publish the same verified candidate without another owner decision or release run
- **AND** public access SHALL remain conditional on a successful public smoke check

#### Scenario: A check is missing or fails

- **WHEN** required evidence is absent, stale, failed, or for another candidate
- **THEN** the run SHALL stop or wait within a bounded window without opening ordinary public access

#### Scenario: Run or candidate is untrusted

- **WHEN** a caller uses a rerun, a different revision or candidate, or an unauthorized actor or branch
- **THEN** the controller SHALL reject the request before modifying production

#### Scenario: Recovery or rollback is needed

- **WHEN** a run requires independent recovery evidence or fails during deployment
- **THEN** the existing recovery and rollback checks SHALL still apply
- **AND** a later manual recovery or rollback SHALL retain its own scope and explicit operation
