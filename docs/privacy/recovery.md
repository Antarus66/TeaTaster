# Recovery and scheduled cleanup

Keep a dedicated, access-controlled removal journal independent of every
database generation. Restrict its storage and the service role. Never print raw
records or copy them into logs, tickets, artifacts or the repository.

## Prepare storage

- Standalone production Compose needs a persistent directory mounted at
  `/var/lib/tea-removals` owned by the API identity with mode 0700. Preserve it
  separately from PostgreSQL, including across container replacements.
- With `TEA_DATABASE=neon`, configure `TEA_REMOVAL_BUCKET`, the AWS region and
  restricted SDK credentials on the protected runtime and maintenance jobs.
  Use an independent private encrypted bucket. Limit the writer to conditional
  object creation and reading under `removals/`. Deny replacement, public access
  and deletion by the application identity. Give recovery operators read access.
  Never mount local container storage as the Lightsail recovery authority.
- Set one source per environment and generation lineage. Keep generation
  attestation and the verified source head under separate operator control.
  Never infer the last valid position from a restored database or a listing.
  If ownership, continuity, access or completeness cannot be proven, stop.
- Require production settings. Development can exercise isolated fixtures using
  an explicitly injected journal. An unsent development outbox proves no remote
  delivery.

## Run daily

Use the restricted operational identity. Before enabling automatic removal,
publish the [schedule](retention.md), record migration activation, preview
`python manage.py expire_trash --dry-run` and check the isolated recovery drill
and replay evidence. Run these commands as independent scheduled jobs in UTC.
The suggested times keep maintenance outside the normal release window.

| UTC | Command | Expected result |
| --- | --- | --- |
| 02:00 | `python manage.py clearsessions` | Expired session rows gone |
| 02:10 | `python manage.py deliver_removals` | Verified position or zero before the first removal |
| 02:20 | `python manage.py expire_trash --apply` | Number of expired rows |

Alert on nonzero exit. Pause expiry during a journal incident and keep session
cleanup independent. Re-run delivery before resuming. New removals allocate
positions under the same database lock as their outbox writes. A production
commit triggers independent delivery and readback before success. A lost
acknowledgment can leave a committed removal pending. Retry delivery without
repeating the deletion. Existing positions must match byte for byte.

Check the oldest ordinary logs, security events, archive versions, duplicate
objects and provider snapshots against each deadline. Record only the control,
time, count, result and reviewer. Stop recovery for any overdue copy. Retirement
of journal entries needs independent evidence that the final affected backup is
gone and a verified replacement checkpoint. No automated truncation is enabled.
Deleting an event breaks replay. Protect pending entries even past the window.

## Restore offline

1. Block ingress, writes, background jobs and authentication. Use a fresh,
   isolated PostgreSQL target and a separate recovery role. Verify the backup
   lineage, expiry, integrity and the independent source counter. A source
   failure with unprovable pending writes blocks reopening even if the latest
   visible object looks valid.
2. Restore the selected backup, apply reviewed migrations and verify every
   earlier affected identity has a stable matching reference. Refuse copies
   predating that mapping. On a healthy fenced source run
   `python manage.py deliver_removals` and compare the result with independently
   verified committed and delivered positions. Resolve discrepancies first.
3. On the isolated copy run
   `python manage.py reconcile_removals --isolated --watermark "$VERIFIED_HEAD"`.
   Use the configured journal or pass `--journal` only for isolated local drills.
   The command checks each position, reconciles later removals, rotates revoked
   grants, removes restored sessions and advances the restored counter atomically.
   It never opens the service.
4. Repeat the command, verify unchanged results, test that erased accounts,
   stale grants and sessions remain unavailable, and verify unaffected owners
   and retry receipts. Stop for any mismatch or missing evidence. Complete the
   release checks and obtain owner authorization before allowing access.

## Local review

The trash service owns manual confirmation and scheduled expiry. Both call the
same receipt and removal function. Candidate rows carry the deletion instant
and occurrence proof. A transaction locks the owner before ordered tastings
and checks both values again. Expiry tests cover overlapping workers, late
restore, replacement, exact boundaries, retry conflicts, a failed second batch
and session cleanup. The single policy module fixes every deadline.

Sharing owns revision rotation for ordinary withdrawals and restored grants.
Account erasure records its stable identity in the caller's transaction.
The removal outbox uses a database counter instead of a sequence so committed
positions stay contiguous across aborts. File and S3 delivery both require
identical readback. The journal fixture tests conflicts, a lost acknowledgment,
rollback, insufficient permissions and incomplete replay. Commands isolate
operator input from lifecycle logic. No new public fields or admin registrations
are needed.

An isolated PostgreSQL drill copied synthetic data into an empty database
before expiry, account deletion and grant revocation. The dry run counted one
eligible row. Two executions removed one and zero. Two recovery passes left one
unaffected user, one private tasting, one retry receipt and no restored sessions
or grants. This evidence covers a local rehearsal only. Production scheduling,
provider retention controls and external recovery still require verification.
