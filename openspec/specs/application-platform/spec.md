# application-platform Specification

## Purpose

A portable development stack and discoverable REST API.

## Requirements

### Requirement: Containerized workspace
Developers SHALL be able to launch the frontend, API and database from the repository root with Compose and documented configuration.

#### Scenario: Fresh checkout
- **WHEN** a developer starts the stack with empty volumes and configured environment
- **THEN** the database initializes, migrations finish and both the home page and API become reachable without host language runtimes

#### Scenario: Restart
- **WHEN** the developer recreates containers while retaining the data volume
- **THEN** previously committed database records remain readable

### Requirement: API readiness
The stack SHALL report API readiness only when the database is reachable and migrations are applied.

#### Scenario: Unavailable database
- **WHEN** the database goes offline
- **THEN** readiness returns a non-success status until recovery

### Requirement: Discoverable interface
The development API SHALL provide a machine-readable OpenAPI contract and Swagger UI and ReDoc views.

#### Scenario: Browse operations
- **WHEN** a developer visits each documentation route
- **THEN** both views load the same schema with deployed REST operations and authentication requirements

### Requirement: Non-production source reload
The default local, GitHub callback and isolated browser-test Compose stacks SHALL pick up frontend and backend source edits through their existing gateway without manual rebuilds or restarts.

#### Scenario: Frontend edit
- **WHEN** a developer changes a rendered component or its styles
- **THEN** the open browser shows the change without manual navigation

#### Scenario: API edit
- **WHEN** a developer edits an imported Python view
- **THEN** subsequent requests reflect the edit after automatic reload and readiness recovers with existing data intact

#### Scenario: Browser test isolation
- **WHEN** the test stack runs alongside local development
- **THEN** reload works on the test port with the mock authentication handler and no extra callback listener

### Requirement: Deployment isolation
The base Compose stack SHALL run built application images independently of the source tree.

#### Scenario: Deployment
- **WHEN** the base file runs alone and host application sources change
- **THEN** the running application stays unchanged with no source mounts or reload processes
