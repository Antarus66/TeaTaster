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

## Activation and daily operation

Publish the rule and record the applied UTC time of `tea.0015_retention`.
Preview using `python manage.py expire_trash --dry-run` with the restricted runtime
identity on the target. Confirm the recovery drill and save replay checks before
enabling daily execution. Invoke `python manage.py clearsessions` independently
even if expiry fails. See [the recovery contract](recovery.md). Never pass data
through cron arguments or save command output containing private information.
