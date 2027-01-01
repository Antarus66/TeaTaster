## MODIFIED Requirements

### Requirement: GitHub checks critical operation
Pull requests and merge groups SHALL run the smoke test and both fast unit suites in parallel. The required status SHALL accept only success from all three jobs.

#### Scenario: Critical journey fails
- **WHEN** the application fails to start or the critical journey fails
- **THEN** the required pull request status fails

#### Scenario: A unit suite does not pass
- **WHEN** a frontend or backend unit job fails, skips, or stops before completion
- **THEN** the required pull request status fails
