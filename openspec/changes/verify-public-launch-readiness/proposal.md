# Launch readiness

## Why

Local security checks cannot establish the state of a real host. The release needs one decision based on the exact candidate and all approved checks.

## What Changes

- Require current v2 operation, discovery, conditional write, recovery and retirement evidence. Include proposed terms and account operations as they land. Preserve the existing private readiness and development schema paths.

- Extend production checks for privacy, infrastructure, least privilege and rollback. Close gaps in code and deployment configuration.
- Keep security and availability alerts. Exclude optional application error monitoring and automatic backup rotation.
- Coordinate independent workers, contract checks and the final design comparison. Preserve the existing authority for release and production verification evidence.

## Capabilities

### New Capabilities

- `launch-readiness` — Candidate-specific verification of the integrated free service and reasons to keep access closed.

### Modified Capabilities

None.

## Impact

Release owns launch checks under `testing/deployment/`, the launch evidence extension in `deployment/release.py`, integration results and the scheduling record. Consume production scripts and CI without replacing their authority. No new user interface or product API.

**Parallel implementation.** None for local check development. Final acceptance requires the other eight launch changes, a verified hosting target and the live checks in `harden-production-deployment`.

The coordinator serializes gateway, configuration, migration, CI and generated contract edits. `deploy-lightsail-neon` owns cloud adapters and workflows. Reuse its evidence if selected. Keep unrelated plans open. See [parallel plan](parallel-plan.md).
