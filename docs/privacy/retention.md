# Data inventory and retention for the free service

Apply elapsed UTC time. There is no user or runtime setting for these periods.
These are service decisions. Never include a real account, token or payload in evidence.

| Location and category | Trigger and deadline | Owner and removal |
| --- | --- | --- |
| Browser local storage `tea.drafts`, guest and owner devices | 30 days from the last persisted edit at next recovery. Reading does not renew the period. | Tasting draft recovery drops expired entries. Unconfirmed saves keep their exact bytes and lock until resolved. A server erasure cannot clear another device. |
| Browser `tea.language`, `tea.wheel-labels.<language>.v1`, tab `tea.details` | Preference and up to four public wheel label sets per language until replaced or site storage is cleared. Tab selection ends on removal or tab close. | Browser and shell. No private server copy of these preferences. |
| Browser session and anti-forgery cookies, PostgreSQL django_session, pending provider state | Session expiry, logout or account erasure. A cancelled or expired pending attempt ends without creating an account. | Authentication checks expiry on access. Invalidate erased accounts immediately. Run clearsessions daily independently of trash. Browser cookie expiry remains enforced. |
| Auth user, tea Identity, social account, email, provider identifiers, returned profile fields and any credentials, proposed registration evidence | Active account as needed. End on erasure except for a documented specific retention duty. | Accounts removes associations, credentials and evidence. Keep historical public terms text separately from personal receipts. |
| PostgreSQL tea Tea, Tasting, ObservationGroup, Pick and PurgedReceipt | While the account needs the records. Archiving keeps tea. A purged tasting leaves only the owner-scoped retry receipt until account erasure. | Account erasure deletes dependents before protected parents. Tasting saves check the receipt before creating records. Shared tea types and public wheel versions, nodes and translations are outside account deletion. |
| Trashed tastings and their groups and picks | 30 × 24 hours after the latest move to trash or after activation of migration 0015, whichever is later. Existing trash receives the entire initial grace period. | Daily expiry checks owner, timestamp and occurrence under lock. Restore starts no timer. New trash starts a new timer. Explicit owner confirmation can remove earlier. |
| ShareLink and note visibility | Until withdrawal, trash, erasure or authorized administrative revocation. No periodic expiry while active. | Sharing deletes the grant and rotates the revision. Restore cannot revive it. Recipients may retain external copies. |
| Application logs if retained, security events in the restricted collector | 30 days for ordinary records and 90 days for security events from collection. | Operations checks the oldest record in each destination and its expiry rule. Continue suppressing raw requests, tokens, cookies, notes and provider data. |
| Database archives, provider snapshots and all object versions | 30 days maximum from each copy's creation, including noncurrent and duplicate copies. | Operations verifies actual storage lifecycle or documented disposal on every generation. Keep the candidate closed until excess copies are removed. No rotation workflow is introduced here. |
| PostgreSQL recovery outbox and independent protected removal journal | Undelivered events persist. For delivered events wait at least the 30-day backup window and verify every earlier affected copy is gone before retiring entries. | Recovery operator reconciles by position and opaque reference. Only a verified checkpoint allows acknowledgment and reopening. Keep continuity evidence outside the restored database. |

## Correspondence

The operator is the only mailbox reader. Use phone alerts, prompt triage
and twice-weekly backup checks of both domain inboxes, including spam.
Verify device alerts before relying on them. Do not forward to personal
mail. Handle urgent risks immediately. Measure rights deadlines from receipt.
Monthly cleanup is independent of monitoring and response deadlines.

| Category | Start of retention period | Action |
| --- | --- | --- |
| Ordinary support | Final response or resolution, whichever is later | Delete the thread at the first monthly review at or after 30 days. |
| Rights requests and content reports | Resolution, including any open challenge | At closure discard unnecessary correspondence, attachments, link tokens and verification material. Retain only reference, dates, result, reasons and essential contact details. Delete this record at the first monthly review at or after 90 days. |
| Spam and irrelevant messages | Identification | Discard immediately after checking for misclassified requests. |
| Dispute or specific legal duty | Documented need | Isolate only required evidence. Record the reason and review date. Delete when the need ends. |

Review on the first day of each month, with no delay beyond one additional
calendar month after the threshold. Record closure and due dates in UTC
privately. If a case reopens, review the remaining need and mark it open.
Reassess unresolved cases monthly. Do not expire mail by arrival date alone.
Check Sent, Drafts, Trash, local copies and attachments as well as Inbox.
Keep a dated count for the review without copying message content into logs.
No automated mailbox deletion runs. After a restore, repeat cleanup before
resuming access. [Provider backups](https://www.cesky-hosting.cz/napoveda/zalohovani-a-obnoveni-dat/)
may retain earlier mailbox copies for up to one month independently of
application backup expiry.

## Activation and daily operation

Publish the rule and record the applied UTC time of `tea.0015_retention`.
Use the [restricted preview and daily jobs](recovery.md#run-daily). Confirm the
recovery drill and save replay checks before enabling daily execution. Session
cleanup runs independently even if expiry fails. Never pass private data through
cron arguments or save command output containing private information.

## Verify every destination

Run this read-only check on a restricted workstation. Use the actual candidate
fingerprint from the [release record](../../testing/deployment/LAUNCH.md).
Keep both JSON files outside the checkout with mode 0600. Export them from
independently controlled sources. The checker compares their contents. The
operator must verify the source identities and access controls.

```sh
python3 -B testing/deployment/retention_evidence.py "$FINGERPRINT" "$INVENTORY" "$READBACK"
```

Both files contain exactly `candidate`, `captured`, `ordinary`, `security` and
`backups`. Use UTC ISO 8601 timestamps and opaque references with a `ref-`
prefix. Use a fresh inventory and then collect the storage readback. The
check rejects exports a day old, future timestamps or different candidates.
Never include log bodies, filenames, account details, paths or access keys.

1. Export the inventory from the protected destination register, backup
   creation receipts and verified disposal records. For each log class list
   the destination references. Explicitly supply an empty list only after
   verifying there are no destinations. Under `backups`, map every store
   reference to a list of copies. Include daily and pre-change backups,
   historical objects, replicas, offline exports and provider snapshots.
   Each copy has `id` (unique version reference in the store), `kind`
   (`current`, `noncurrent`, `duplicate` or `snapshot`), `created` and
   `disposal`. Use null for a retained copy. A removed copy requires a
   `disposal` object with the actual removal `time` and `receipt` reference.
2. Read every page of the live collectors and storage inventories. Check all
   versions including those hidden by delete markers. For each log class map
   each destination reference to `complete` (true), `control` (effective rule
   reference), `days`, `count` and `oldest` (minimum collection time, null
   only for zero records). Check the configured rule and actual oldest
   surviving record together. Never substitute the most recent event.
3. In the readback map each backup store to `complete` (true), `control`
   (verified storage control or operator disposal record reference) and
   `copies`. For each surviving copy export `id`, `kind`, `created` and
   the effective removal deadline `expires`. Use its original creation
   time even after another version becomes current. If a listing is partial,
   a control is unknown or a disposal cannot be proven, stop.
4. Require a zero exit and verify that the retained count agrees with the
   complete source listing. A missing, extra, duplicate or overdue copy
   blocks acceptance. Check again after corrective action and before reopening.
   Record the protected evidence reference for log applicability and the
   all-generations backup check. The checker neither changes storage nor
   authorizes a release.

The [synthetic examples](../../testing/deployment/test_retention.py) exercise
both exports and exact deadlines. Rehearsals supply no live evidence.
