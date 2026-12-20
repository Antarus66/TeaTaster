# Spec Delta

## ADDED Requirements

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
