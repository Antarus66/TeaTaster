# Fixed data retention

## Why

Trashed tastings can persist indefinitely. Ordinary local drafts already expire at recovery, while unconfirmed saves need different handling.

## What Changes

- Enforce fixed periods for trash, logs, sessions and backups. Automatically remove expired trash using a scheduled, bounded job.
- Preserve explicit manual purge and restore. Recheck concurrent changes under lock. Prevent erased data from returning after recovery.
- Document only the required data inventory and retention rules. Exclude configurable periods and a new backup rotation system.

## Capabilities

### New Capabilities

- `data-retention` — Fixed expiration rules and recovery safeguards.

### Modified Capabilities

- `tasting-history` — Separate scheduled expiry from owner-confirmed emptying and clarify the recovery window.

## Impact

Tastings owns `backend/tea/features/tastings/trash/`, a management command, retention checks and the protected restore reconciliation interface. The operator invokes the command. No public API or layout change.

**Parallel implementation.** None for policy and cleanup tests. Require a verified replay guard before enabling permanent expiry. Reuse the integrated v2 entry_version contract and PurgedReceipt model.

Keep manual v2 purge and scheduled expiry on the same owner-locked removal path. `implement-account-data-management` supplies erasure events. `deploy-lightsail-neon` owns cloud schedules and storage. `verify-public-launch-readiness` checks the resulting candidate.
