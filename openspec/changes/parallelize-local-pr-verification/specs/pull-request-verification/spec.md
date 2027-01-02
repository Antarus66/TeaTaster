# Spec Delta

## ADDED Requirements

### Requirement: Local runs share adaptive capacity
Local verification SHALL share one worker budget across worktrees on the same host for the same user. The budget SHALL account for nested workers, CPU demand, memory pressure, swap activity and available disk space.

#### Scenario: Two worktrees request capacity at once
- **WHEN** two runs request the last available capacity
- **THEN** only one receives it
- **AND** the other can proceed when capacity returns without starvation

#### Scenario: Load changes during verification
- **WHEN** pressure increases or available capacity falls below current use
- **THEN** the runner limits new work and preserves active checks
- **AND** it resumes queued work after sustained recovery

#### Scenario: Resource data is incomplete
- **WHEN** a load measurement fails
- **THEN** the runner reports the gap and uses conservative shared limits
- **AND** it starts no uncoordinated work if it cannot establish ownership

#### Scenario: A coordinator exits unexpectedly
- **WHEN** a coordinator exits while its children still use resources
- **THEN** other runs retain their own allocations
- **AND** the runner recovers abandoned capacity only after it checks that the associated work stopped

### Requirement: Parallel checks preserve complete local evidence
The local command SHALL execute every existing check across all six groups for the same clean commit on success. Independent checks SHALL run concurrently when capacity permits. Check results SHALL belong to one run and one worktree.

#### Scenario: A prerequisite is incomplete
- **WHEN** a required build, report or service is unavailable
- **THEN** no dependent check consumes partial output or evidence from another run

#### Scenario: Both API modes pass
- **WHEN** the runner produces a local contract receipt
- **THEN** it has fresh strict results for both flag states and the matching candidate
- **AND** it preserves the existing receipt checks and local evidence restrictions

#### Scenario: Evidence is incomplete or invalid
- **WHEN** a check fails, stops, skips, lacks evidence or reports a different commit
- **THEN** verification returns a nonzero status and identifies affected checks
- **AND** a dirty worktree or a changed revision also prevents success

#### Scenario: A user interrupts a run
- **WHEN** the user interrupts verification
- **THEN** the runner stops new work and reports an incomplete run
- **AND** it releases only its own resources after its workers stop

### Requirement: Concurrent browser tests preserve isolation and coverage
Independent browser tests SHALL run concurrently on the host when capacity permits. Increasing worker counts SHALL require no additional Docker stack per worker. Tests SHALL retain their original assertions, environments and coverage.

#### Scenario: Independent sessions use one gateway
- **WHEN** two eligible tests use the same provider concurrently
- **THEN** each test sees only its own account, session, grants and private data
- **AND** their reports and artifacts remain separate

#### Scenario: Tests change shared state
- **WHEN** a test changes global catalog data, provider settings or flags, or its isolation is unknown
- **THEN** it has exclusive access to the affected environment
- **AND** subsequent tests wait until the runner checks for a clean state and a ready gateway

#### Scenario: Results disagree with discovery
- **WHEN** a shard omits, duplicates or substitutes a test occurrence
- **THEN** the coverage check fails even if the total count matches
- **AND** the runner checks additional flag variants separately

### Requirement: Local verification reports the five-minute target
The runner SHALL measure elapsed time from invocation through cleanup against a 300-second target. It SHALL report the timing outcome separately from the result of all six groups.

#### Scenario: The run meets the target
- **WHEN** all checks pass within 300 seconds including preparation, queue time and cleanup
- **THEN** the report identifies the commit, check durations, waits, worker counts and total elapsed time
- **AND** it records that the run met the target

#### Scenario: A run exceeds the target
- **WHEN** elapsed time exceeds 300 seconds
- **THEN** the runner continues required checks and reports the missed target with the longest dependency path
- **AND** it never counts a failed or incomplete run as a performance success
