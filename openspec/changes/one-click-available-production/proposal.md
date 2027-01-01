# Proposal

## Why

The one-click workflow exists, but its provider services and recovery evidence are incomplete, and its preparation procedure closes the public site. The owner wants repeatable one-click releases that aim to keep production available while retaining the existing checks.

## What Changes

- Complete and verify the missing provider bindings, isolated workers, independent evidence, recovery and release automation.
- Keep the existing Lightsail Small service online during preflight and image registration. Use a single maintenance window for drain, backup, migration, replacement and private checks.
- Reject unsafe inputs before maintenance. After closure, require verified admission or explicit recovery and report the duration of disruption.
- Automate trustworthy, revision-specific evidence and configuration refresh so a later main revision does not require another workflow or per-release approval.
- Retain the single node and check the existing budget. Reconcile the live gate and release ledger from independent evidence.
- Support a one-time transition from a manually published installation. Verify the serving images and the original ledger separately. Preserve the existing accounts and recovery checks.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `one-click-production-release`: Prepare before downtime, fence writes during replacement and verify the serving revision on each release.

## Impact

Affected areas include `.github/workflows/`, `deployment/`, `testing/deployment/`, release and recovery documentation, AWS Lightsail, CloudFront, IAM, Lambda, S3, Neon and GitHub environments. Database migration practices and worker ownership may need changes; product API changes are not assumed. Costs, provider capabilities and the current live configuration need verification.

**Parallel implementation.** `deploy-lightsail-neon`, `bind-private-deployment-services` and `prepare-first-production-release` overlap release contracts, controller configuration and recovery. Their verified recovery and security outcomes are prerequisites, but their existing maintenance-specific steps must be reconciled with this change. One coordinator owns shared workflow, edge, controller and task edits; independent discovery and isolated tests may proceed against agreed interfaces. Serialize live provider changes and shared contract edits. This change owns its OpenSpec deltas and coordinates any changes to deployment automation and tests.
