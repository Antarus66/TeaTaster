# Tasks

## 1. Fixed rules and inventory

Start independently. Own docs/privacy and fixed retention rules. Coordinate the trigger names with public notices.

- [x] 1.1 Deliver the required data inventory in 12.1 and retention rules in 12.3. Match every data category to a location, trigger, enforcement action and owner. Keep actual personal records private.
- [x] 1.2 Encode fixed trash, log and backup periods. Test exact UTC boundaries, immutable durations and the grace period for older trash. Verify no runtime duration setting exists.
- [x] 1.3 Confirm local draft recovery, locked retries and session behavior against the table. Give the legal worker the reviewed schedule and mention the initial grace period.

## 2. Scheduled cleanup

After group 1 own backend/tea/features/tastings/trash and the expiry command. Reuse the v2 purge service and PurgedReceipt.

- [x] 2.1 Implement dry-run and bounded automatic trash cleanup. Verify 0, 1, 100 and more than 100 eligible rows, protected records, count-only output and resumable failures.
- [x] 2.2 Recheck owner, current deletion instant and exact entry_version under locking. Test restore-first, expiry-first, overlapping workers and a fresh trash transition.
- [x] 2.3 Verify identical replay 200 without recreation, changed payload 409 and receipt removal at account erasure. Keep automatic removal disabled until this check passes.
- [x] 2.4 Schedule daily cleanup of expired sessions and eligible trash using the restricted job identity. Verify repeated execution and no changes to manual purge confirmation.
- [x] 2.5 Verify 30-day regular log and 90-day security event expiration where those records exist. Check the existing backup expiry control against every copy without adding a rotation job.

## 3. Recovery safeguards

After group 1 reserve the recovery journal and outbox migration. The account and sharing workers consume this contract after a fixture passes.

- [x] 3.1 Define trusted event types, opaque references, commit ordering and a recovery watermark. Prove that replay is idempotent and journal data stays private.
- [x] 3.2 Exercise durable event delivery with a failed transaction, lost receipt, delayed replay and missing watermark. Confirm a gap blocks reopening.
- [x] 3.3 Rehearse restoring an older copy into an empty isolated database. Verify removal of erased accounts and expired tastings and invalidation of restored sessions and revoked grants.

## 4. Combined verification

After groups 2 and 3 use a disposable candidate with the integrated erasure and sharing behaviors.

- [x] 4.1 Run `python3 testing/backend/verify.py` from the repository root. Record migration, ownership, access, compatibility and scenario evidence. Identify any missing cases or skips before sign-off.
- [x] 4.2 For history and tasting run `npm run api:generate`, `npm run api:check`, `npm run api:test` and `NEXT_PUBLIC_API_VALIDATION=strict npm run api:verify` from frontend against the updated development contract during implementation and again before completion. Require current results for restore, manual purge, occurrence conflicts and save replay. Run the real scheduled command twice against representative data. Check elapsed-time boundaries, replay protection, recovery proof and a safe stop before enabling any production schedule.

## Local evidence for 2.4 and 2.5

The expiry stage used disposable fixtures on base `90e8e70`. No schedule was
activated. No live collector, backup control or cloud identity was verified.
Keep those checks open for the intended candidate. Group 4 still requires
the combined account and sharing revision and the coordinator's API checks.

- `python3 -B testing/deployment/rehearse_retention.py` passed. The fixed UTC
  jobs used a fresh production-shaped database and a private journal. Preview
  found zero during grace and one after grace. Two runs removed one then zero,
  kept active and recent entries, one receipt and the current session. A gap
  stopped expiry while session cleanup succeeded. Extra authority, credentials,
  incorrect job or settings and unknown actions failed before removal.
- `python3 -B -m unittest discover -s testing/deployment` passed all 39 tests.
  Complete private exports covered both log classes, object versions,
  duplicates, provider snapshots and verified disposal. Checks rejected wrong
  deadlines, stale or incomplete evidence, duplicate references and mismatches.
  See [the read-only procedure](../../../../docs/privacy/retention.md).
- Both modes of `python3 testing/backend/verify.py` passed all 17 stages.
  Each checked 111 harness tests, 293 Django tests and 21 without historical
  adapters with no skips. All 15 migrations, seeds, 181 historical requests,
  the 21-operation schema and manual purge proof, rollback and contention
  tests passed. No public route, model or migration changed.

### Backend review

The operations owner keeps timer dispatch in `config.retention`. The trash
owner keeps confirmation, owner locks, receipt writing and per-batch commits
in the existing services. The job holds the setup lock across those commits
without an outer transaction. The production grant verifier has a single
implementation for the API and scheduled jobs. No new exception is needed.
Only the runtime password reaches the job. No HTTP adapter, session secret,
OAuth credentials or public purge permission is needed. The fixed durations
have one source shared by Django and the offline checker.

The first production-shaped run exposed a rejected configured file journal.
The retention service now revalidates the mounted directory at delivery and
replay. Existing path and S3 behavior remains covered. The journal regression
test rejects changed permissions, and the repeated real job verifies delivery.
The independent commands reuse Django discovery and keep session cleanup
available during a journal incident. No new daemon or backup rotation runs.

## Combined verification on 27 December 2026

The coordinator tested the integrated application with the account erasure
and sharing services. This supersedes the earlier outstanding local tests.

- The normal and strict backend checks passed on the application code in
  `f5f03c0`. All 16 migrations, 181 compatibility requests, 113 routes,
  26 schema operations, 322 tests and 21 tests without legacy adapters
  passed. The 635 scenario entries describe inventory only. No test was
  skipped. Migration 0015 follows 0014 and precedes the 0016 terms receipt.
- The owner lock, occurrence check and receipt insert share a transaction.
  Expiry uses the same service as explicit purge. Tests exercise competing
  restore, repeat removal, interruption and new trash dates. The journal
  callback runs after commit. The independent recovery command verifies a
  contiguous position before release. It never trusts a restored session.
- The scoped revisions `319065c` and `8092c3b` passed generation, pair checks,
  146 response examples, 22 transport checks, strict requests for 258 cases
  and 210 retired routes. The matrix includes save replay, purge conflict,
  confirmed purge and restore. The same application contract is used in
  both integration checkouts. Regenerate evidence for each new candidate.
- The isolated rehearsal on `e25522a` ran the actual restricted jobs twice,
  including the preview and refusal cases. Recovery replay passed twice
  after importing a pre-erasure dump. A missing event blocked reconciliation
  and the source stayed unchanged. Verify protected copies, host scheduling
  and the real storage permissions separately before activation.
