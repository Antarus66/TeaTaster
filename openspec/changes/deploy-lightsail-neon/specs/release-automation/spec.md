# Spec Delta

## Purpose

Give Tea Taster continuous verification and agent-operated setup with automatic releases after the first verified launch.

## ADDED Requirements

### Requirement: Agent-operated setup
The implementation agent SHALL configure and verify the authorized provider accounts with available tools and browser sessions. It MUST limit handoffs to actions requiring the owner's identity, authorization, spending or release decision.

#### Scenario: Routine configuration and resumption
- **WHEN** an authorized setup starts or resumes
- **THEN** the agent checks existing state, completes outstanding configuration, verifies the effective settings and records redacted results and remaining blockers
- **AND** matching resources are reused without duplicate charges or changes to unrelated infrastructure

#### Scenario: Owner-only action
- **WHEN** authentication, consent, additional access, a purchase, a paid plan or a destructive operation needs approval
- **THEN** the agent identifies the exact action, scope, cost and consequences, waits for that authorization and continues unrelated safe work
- **AND** a budget, existing session or earlier approval for another action does not authorize the operation

### Requirement: Provider preparation before first release
The agent SHALL support authorized account, mail, certificate and infrastructure setup while application work continues. Setup MUST preserve public application denial and MUST NOT start a release, grant tester access, migrate production data or approve a revision.

#### Scenario: Parallel work is incomplete
- **WHEN** an integrated revision or live provider permission is still pending
- **THEN** the agent can inventory resources, verify authorized settings and rehearse with isolated data independently
- **AND** an unapproved charge, unknown cost or incompatible plan blocks the affected purchase without removing any access control
- **AND** the agent defers new billed compute until the private test window approaches and its cost is authorized

#### Scenario: First www record for the closed distribution
- **WHEN** the owner authorizes the website record change at Český hosting
- **THEN** the agent verifies the certificate, renewal record, mail, rollback and closed HTTPS edge before setting the www CNAME
- **AND** registration, nameservers, DNSSEC, bare-domain records, mail and automatic DKIM rotation remain unchanged
- **AND** application traffic can reach only the closed CloudFront entry point through the canonical DNS records
- **AND** the agent checks external resolution, TLS, access denial and two-way mail after propagation and keeps admission closed during any recovery

#### Scenario: A contact route is unverified
- **WHEN** either support or privacy cannot receive a test, reply from the intended address or protect a private destination
- **THEN** the agent withholds promotion of the public profile and reports the affected route without exposing private contact data

### Requirement: Continuous verification of every revision
GitHub Actions SHALL check every pull request and update, including changes to workflows or documentation, and every resulting revision of main. A successful result MUST cover all applicable automated checks on that exact revision.

#### Scenario: Complete run
- **WHEN** a pull request opens, reopens, changes or becomes ready for review, or a revision lands on main
- **THEN** CI runs backend architecture, migration and compatibility checks, Django and API tests, frontend architecture, formatting, lint, type, unit, design, Storybook, visual, build and browser journeys
- **AND** it builds and exercises all three production images on the target architecture, runs deployment, privacy and recovery rehearsals and validates the workflows and specifications

#### Scenario: Incomplete run
- **WHEN** a required check fails, times out, is skipped, cancelled, withheld or missing, or an expected case or approved visual reference is lost
- **THEN** the revision lacks a passing release result and the missing or failing evidence is identifiable
- **AND** neither a previous success nor a replacement baseline makes it eligible

#### Scenario: Untrusted change
- **WHEN** CI executes code contributed from a fork or a branch in the same repository
- **THEN** tests use disposable data and credentials without live access, deployment authority or write access to trusted artifacts
- **AND** a pull request artifact cannot become a production candidate

#### Scenario: Generated client and deployed API disagree
- **WHEN** the generated pair differs from the development schema, a required real v2 variant is missing or a retired product route is reachable
- **THEN** CI denies eligibility for that revision without rewriting the generated files or falling back to v1

### Requirement: Release authority after the first launch
The system SHALL queue a production release for every PR merged into protected main after the first successful public release and activation. Routine releases MUST NOT require a workflow dispatch or per-merge approval. The owner SHALL retain the first launch, stop, recovery and rollback controls.

#### Scenario: Activation and stop
- **WHEN** the current state lacks a successful public release, either release switch is off, or protected evidence cannot be read
- **THEN** a merge cannot start production maintenance
- **AND** disabling automation prevents a pending automatic admission

#### Scenario: Verified merge
- **WHEN** the owner merges a PR and the resulting main commit passes its own trusted push checks
- **THEN** the workflow prepares that exact revision, waits for independent evidence and submits the same candidate for publication without an operator action
- **AND** the release records the PR, actor, run, revision, candidate and automatic decision

#### Scenario: Ineligible source
- **WHEN** a PR closes without merging, a direct push has no matching merged PR, or a required job, budget check or artifact fails verification
- **THEN** the workflow cannot start maintenance or admit a candidate for that revision

#### Scenario: Overlapping merges
- **WHEN** another merge lands during a release
- **THEN** queue each merge without cancelling an active release or replacing pending work
- **AND** reject a stale revision that would move production backwards, a replay or an unresolved private release

#### Scenario: Unauthorized dispatch
- **WHEN** another writer, a bot, a rerun, an untrusted workflow, a different repository or a non-main ref attempts to release
- **THEN** release authority is denied even if the request supplies the owner's name and a valid candidate ID

#### Scenario: Local and production only
- **WHEN** a release starts after local and CI checks
- **THEN** the system MUST use the single production deployment for private verification and subsequent public access without requiring a separate staging environment

#### Scenario: Explicit maintenance decision
- **WHEN** the owner selects the first passing main revision and authorizes private preparation with the stated downtime
- **THEN** only that revision's verified build can be deployed to production with public access closed and the owner receives its identity, checks, risk, backup status and rollback target
- **AND** ordinary visitors cannot reach that candidate until a separate publish decision

#### Scenario: Another pull request merges during preparation
- **WHEN** a release pins a successful protected main push and newer pull requests merge
- **THEN** preparation uses only the selected SHA, its successful run, verified image archive and matching contract
- **AND** it need not wait for checks on unrelated later revisions
- **AND** it stops if ancestry, protected workflow content, approvals, current safety checks or artifact validity cannot be verified

### Requirement: Evidence-bound publication
The release system SHALL require successful automated and live checks followed by a fresh protected decision for the same immutable candidate. It MUST preserve an audit trail and prevent overlapping or replayed releases.

#### Scenario: Approved release
- **WHEN** the first launch has owner approval or an eligible automated release has complete current evidence for the privately tested candidate
- **THEN** the system records the decision source and time, confirms the deployed images and configuration, and admits public verification for at most 120 seconds without rebuilding or rerunning migrations
- **AND** sustained access requires a successful public check on the same deployment and unchanged gate version. Failure closes access and an interrupted check expires closed
- **AND** the release reports the live identity and the result of public verification

#### Scenario: Invalidated approval
- **WHEN** a build, domain, configuration, policy, credential version or required result changes, a live check is missing, or a decision predates the checks
- **THEN** publication stays blocked with a redacted explanation and requires new evidence and approval
- **AND** local substitutes cannot satisfy live OAuth, staff MFA, browser policy, recovery, monitoring or transport checks

#### Scenario: Performance evidence
- **WHEN** any required mobile or desktop test with an awake or waking database is missing, belongs to another candidate or fails the interactive tasting performance requirement
- **THEN** publication is blocked even if every other check passes
- **AND** the owner sees the affected group, measured result or evidence gap and the required limit without an automatic capacity purchase

#### Scenario: Conflict or interruption
- **WHEN** two releases overlap, a completed decision is replayed or a switch fails partway through
- **THEN** the conflicting operation cannot change the approved target and an uncertain or unsafe candidate remains closed to visitors
- **AND** restoring public access or publishing an earlier version requires a fresh owner decision for a verified compatible candidate

### Requirement: Combined launch evidence
The release controller SHALL require approved public inputs for promotion and all applicable launch and hardening outcomes for the exact inspected candidate before admitting traffic. It MUST permit isolated verification with development fixtures while preventing preview promotion and unverified release.

#### Scenario: Preview or incomplete release inputs
- **WHEN** CI passes with preview notices, unverified contact details or mismatched application and document identities
- **THEN** the checks remain available for review and no promotable artifact or production approval is issued

#### Scenario: A private candidate awaits evidence
- **WHEN** an authorized private preparation succeeds but a launch control, conditional determination, recovery proof, security check or performance group is missing, expired or for a different candidate
- **THEN** both publication and rollback remain blocked and a successful rehearsal cannot supply the missing evidence
- **AND** admission requires complete current observations followed by a separate protected decision for the same candidate
