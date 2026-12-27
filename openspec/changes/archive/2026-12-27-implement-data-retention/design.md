# Fixed data retention

## Context

Tasting.deleted_at marks trash. Manual v2 purge checks the reviewed entry_version for every owned trash occurrence and retains a minimal PurgedReceipt. Ordinary local drafts expire at the next recovery. The roadmap defers self-service export and deletion. These changes supersede that deferral only for the approved launch scope.

## Goals / Non-Goals

Use fixed policy constants and a scheduled command. No operator-adjustable periods, automatic backup rotation feature or new retention controls. Keep the existing manual purge API.

## Decisions

Preserve conditional PATCH on `/api/v2/tastings/{id}/state/` with CSRF and the reviewed If-Match. A restore returns 200 with a fresh tag and keeps the record private. Manual emptying follows every offered trash page, freezes IDs and entry_versions at confirmation and sends batches of 1–100 to POST `/api/v2/trash/purges/`. Require empty 204, invalid proof 400 and whole-batch conflict 409 for a replaced occurrence. Do not retry automatically. Scheduled expiry uses the locked service internally and never invents a confirmation.

### Fixed inventory

Maintain a single reviewed data inventory and retention table under `docs/privacy/` for 12.1 and 12.3. Cover browser keys, account identity and terms, provider fields, database relations, sharing, logs and backup locations. Record each trigger, fixed lifetime, owner, enforcement method and justified exception. Keep real records and protected details private.

| Category | Rule |
| --- | --- |
| Active account, teas and tasting data | Keep while necessary for the active account. Honor earlier applicable erasure. Archiving alone never deletes tea. |
| Terms evidence and minimal retry receipts | Keep while needed for the account. Erase with it unless a specific lawful retention duty applies. |
| Trash | 30 × 24 hours since the latest move to trash, measured in UTC. |
| Ordinary local draft | Existing 30-day rule since the persisted edit, enforced on recovery. Preserve locked pending saves. |
| Sessions | Enforce actual expiry at access. Purge expired records daily. Invalidate erased accounts immediately. |
| Application logs if present / security events | 30 / 90 days since collection. Preserve existing suppression of application payloads. |
| Database backup copies | 30 days from creation across versions and copies. Verify expiry through existing storage controls or a recorded operator action. |

Do not add configuration knobs. Separate required expiry verification from declined automatic rotation. The hosting plan already describes storage lifecycle behavior. Coordinate with its owner and avoid adding automation here.

### Scheduled trash expiry

Use a daily management command with a dry run, fixed UTC clock boundary and bounded batches of at most 100. Introduce a release timestamp as a migration fact. Give pre-existing trash a full announced 30-day grace period. Evaluate elapsed time against the later of deletion and rollout for those rows. This prevents an unexpected first-run purge. Document the one-time rule before activation.

Read eligible references, then lock per owner in stable primary-key order. Recheck deletion instant, mandatory entry_version and cutoff under lock. A restore or second trash transition must escape the old batch. Reuse permanent removal logic, including a minimal owner-scoped replay receipt. Do not call a public confirmation endpoint or change the manual request shape. Test the delayed retry after permanent removal. Verify original submission replay returns 200 with the original ID, no Location and no recreated data. Changed input returns 409. Account erasure removes these receipts.

Commit small batches independently. A failed batch rolls back and the next invocation resumes. Emit counts and exit status only. Keep the session cleanup independent. The scheduler uses an existing restricted operational identity.

### Recovery boundary

Use a protected erasure journal independent of database snapshots. Store only opaque stable identifiers, event type, commit position and expiry. Cover account and tasting erasure and revoked grants. Tie recording to a transactional outbox with idempotent delivery. Require a verified independent recovery watermark before acknowledging protected erasure or reopening a restored copy. Fail closed on missing continuity. If a database loss leaves a gap, retain isolation for reconciliation.

Replay confirmed removals in a fresh isolated database before access. Invalidate restored sessions and stale grants. Check every backup generation and retire journal entries only after the last affected copy expires. Protect pending events from early cleanup. Coordinate migration ownership with account data. Never copy journal payloads into repository evidence.

## Risks / Trade-offs

- Scheduled deletion is irreversible → preview eligible counts, publish the grace rule and verify restore races before activation.
- A recovered grant could reveal old notes → reject recovery until the newer revocation state is reconciled.

## Migration Plan

Apply the journal and replay safeguards, then rehearse on fixtures. Record the rollout timestamp and publish notices. Enable the daily job only after the recovery drill. Stop scheduling to roll back. Never restore purged records.
