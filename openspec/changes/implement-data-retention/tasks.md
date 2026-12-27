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
- [ ] 2.4 Schedule daily cleanup of expired sessions and eligible trash using the restricted job identity. Verify repeated execution and no changes to manual purge confirmation.
- [ ] 2.5 Verify 30-day regular log and 90-day security event expiration where those records exist. Check the existing backup expiry control against every copy without adding a rotation job.

## 3. Recovery safeguards

After group 1 reserve the recovery journal and outbox migration. The account and sharing workers consume this contract after a fixture passes.

- [x] 3.1 Define trusted event types, opaque references, commit ordering and a recovery watermark. Prove that replay is idempotent and journal data stays private.
- [x] 3.2 Exercise durable event delivery with a failed transaction, lost receipt, delayed replay and missing watermark. Confirm a gap blocks reopening.
- [x] 3.3 Rehearse restoring an older copy into an empty isolated database. Verify removal of erased accounts and expired tastings and invalidation of restored sessions and revoked grants.

## 4. Combined verification

After groups 2 and 3 use a disposable candidate with the integrated erasure and sharing behaviors.

- [ ] 4.1 Run `python3 testing/backend/verify.py` from the repository root. Record migration, ownership, access, compatibility and scenario evidence. Identify any missing cases or skips before sign-off.
- [ ] 4.2 For history and tasting run `npm run api:generate`, `npm run api:check`, `npm run api:test` and `NEXT_PUBLIC_API_VALIDATION=strict npm run api:verify` from frontend against the updated development contract during implementation and again before completion. Require current results for restore, manual purge, occurrence conflicts and save replay. Run the real scheduled command twice against representative data. Check elapsed-time boundaries, replay protection, recovery proof and a safe stop before enabling any production schedule.
