# Isolated recovery and removal replay

Use this check before launch and monthly. It creates a new, offline PostgreSQL
instance, restores a protected copy, applies the independent removal history
twice and destroys the temporary instance. It cannot change the live database,
switch traffic or authorize a release.

## Local rehearsal

From the repository root with Python 3.12 and Docker, run the following commands
on disposable infrastructure. Only local synthetic records enter this rehearsal.
The S3 transport uses an in-memory substitute.

```sh
python3 -B -m unittest discover -s testing/deployment -p test_recovery.py
docker pull postgres@sha256:84962f84a57fd2e6333de040999ad81cb6497e10bbf428579955fec06c5db325
image=$(docker build --quiet backend)
python3 -B testing/deployment/test_recovery.py --offline "$image"
```

The test creates synthetic account, trash, sharing and session data. It refuses
an inconsistent stream, then restores the older copy in a separate empty
instance and verifies two passes. Record only the outcome, timing and revision.
Never print a database dump or individual removal records.

## First installation

The release and recovery workflows share one production lock. Never start
recovery from inside Prepare or remove the lock. A new database has no
application schema to back up before the first migration.

1. For a first publication from a closed state without a candidate, require
   both independent [empty checks](BACKUP-WORKER.md#first-installation).
   Verify the migrations, exact images, setup receipts and private readiness.
   Record the immutable private candidate with a null pre-change backup
   time and the digest of the empty receipt. A successful preparation
   with `private-recovery-pending` gives no recovery or admission approval.
2. Keep the site closed and wait for Prepare to release the production
   lock. With the approved recovery identity, back up this migrated
   database. Obtain the independent head, run the isolated restore drill on
   that exact archive, and verify monitor and alarm delivery. Do not start
   a new backup between that drill and the first publication. A newer
   archive needs a new drill. Retire the initial empty-install configuration.
3. Have the independent publisher supply the candidate-bound recovery proof
   after the drill. Check that the proof is current, then complete private
   testing and the separate admission decision. Reissue the proof and
   repeat the decision if it expires. For the first admission the latest
   backup must follow preparation. Its run must match the drill, and the
   attestation, drill and published evidence must precede the decision.
   Recheck them before opening. If any check fails, keep access closed.

A recorded installation must pass the recovery alarm and metric checks
before closing the public gate. Pass the reviewed database fingerprint
and `{"mode":"monitor"}` to the recovery reader. Only the exact
`{"monitor":"<database fingerprint>"}` response passes this preliminary
check. This response cannot satisfy backup, drill or admission checks.
Require a verified pre-change backup and recovery during preparation and
current recovery at admission. Rollback never uses the empty exception.

### Interrupted preparation

A cancelled GitHub job can release its concurrency slot while the cloud
controller or a worker continues. Before manual recovery, confirm the
durable release state is unlocked. Verify no outstanding requests,
workers or database writers remain. Keep the edge closed and reconcile
any uncertain result with the operator. Do not clear the lock by age.
Use the same account, bucket and service for both controllers and both
recovery environments. Configure `TEA_AWS_ACCOUNT`, `TEA_RELEASE_BUCKET`
and `TEA_SERVICE` in the protected recovery environments. Compare each
with the reviewed controller ARN and profile. Verify the private bucket
has versioning, encryption and public access blocks. Do not expire current
coordination records or allow deletion. Review retention of old versions.

1. Render the [policy fragments](DELIVERY.md#offline-checks). Grant
   `coordinate-initialize` only to setup. After verified closure and with
   no running operations, use
   `Coordination(s3, bucket, service, account).initialize()` from
   [release_store.py](release_store.py) once. Remove setup access.
   Independently verify all three records. Reconcile any partial setup
   before continuing. Never recreate a missing record automatically.
2. Attach `coordinate-release` to the two controllers only. Attach
   `coordinate-backup` and `coordinate-drill` to their corresponding
   recovery roles only. Each can read the three exact coordination keys
   and conditionally replace its own. Recovery gets no release records.
   Verify denial of peer writes, unconditional writes and other services.
3. Before work, each operation claims its own record and reads both
   peers in the same bucket. These checks rely on [S3 consistency](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html#ConsistencyModel)
   and [conditional writes](https://docs.aws.amazon.com/AmazonS3/latest/userguide/conditional-writes-enforce.html).
   The release holds its claim across the entire controller run, including
   its own pre-change backup. A normal return frees only the held version.
   Any failure after entry leaves the claim in place. This includes a
   rejected admission even when the release state has been restored.
   Alert the operator immediately. Reconcile before retrying and before
   the 26-hour backup deadline.
4. For a stranded claim, stop triggers and confirm closure. Reconcile
   controller, worker, database, release and recovery records first.
   Record the run, version and ETag. After operator review, use isolated
   repair access for that exact key. Write a new free generation with
   `If-Match` on the reviewed ETag. Stop on conflict, verify the new
   version and revoke repair access. Do not reuse the interrupted run.

Keep scheduled recovery disabled until cancellation in both directions
has been tested independently of GitHub concurrency on the installed roles.

## Independent head

Use one protected, versioned, encrypted removal bucket per database lineage,
separate from the backup bucket. Set `TEA_REMOVAL_BUCKET` in the protected
drill environment. Keep these duties separate.

1. The application conditionally creates canonical journal events under
   `removals/`. Prevent overwrite and deletion. It cannot write the verified
   head or drill receipts.
2. A separately authorized verifier establishes the current committed and
   delivered positions on the fenced source. Follow the
   [retention procedure](../docs/privacy/recovery.md). Confirm stable identity
   mapping, successful delivery and a complete byte-for-byte match through
   the source counter. Stop if pending writes or continuity are uncertain.
   Never derive the position from a restore, bucket listing or the highest
   visible event. Keep this verification independent of the backup and drill
   roles.
3. Only this verifier may publish the latest attestation at
   `verified-heads/<database>.json` in the removal bucket. Preserve prior
   versions, supply an S3 SHA-256 checksum and protect the prefix against
   replacement by any other writer. Publish after the selected backup with
   enough time for the drill to finish within one hour of verification.
4. The drill identity reads the protected head, immutable events, bucket
   protections, backup receipt and selected archive version. Allow creation
   of sanitized results under `drills/` and failure notifications. Deny
   journal mutation, source database access, releases and live credentials.

Use a UTF-8 JSON object with exactly these fields. The complete head must fit
in 1024 bytes.

| Field | Verified value |
| --- | --- |
| `database` | Lowercase SHA-256 hex of UTF-8 `tea@` followed by the approved direct Neon hostname, matching `recovery.source` |
| `bucket` | Exact name of the configured independent bucket |
| `prefix` | Literal `removals/` |
| `committed` | Independently established nonnegative integer position N |
| `delivered` | Independently confirmed integer equal to N |
| `verified_at` | ISO 8601 UTC timestamp at or after the backup, within five minutes of S3 modification time |
| `sha256` | Lowercase SHA-256 hex over the ordered canonical event stream |

Read positions 1 through N in order. Format each position as 20 decimal
digits with leading zeroes, followed by `.json` under `removals/`. Hash the
exact bytes written by the retention service followed by one LF byte per
record. A verified zero position uses the empty stream. Each event must be
versioned, encrypted, at most 1024 bytes and no newer than the attestation.
The drill checks the head again after cleanup. A changed version, stale
timestamp, gap, mismatched digest or uncertain source blocks the receipt.

## Protected operation

Configure the [recovery environments](HOSTING.md#recovery-jobs) and verify
access separation and alert delivery before enabling
`TEA_RECOVERY_ENABLED`. The protected workflow builds the backend from the
reviewed revision before AWS authentication. It pins the local Docker image
ID for this run. The owner can select `drill` in the **Protected recovery**
workflow on protected main. No app or cloud credentials enter either
offline container.

### Separate rehearsal and recurring operation

1. Set the repository variables `TEA_RECOVERY_ENABLED` and
   `TEA_RECOVERY_SCHEDULE_ENABLED` to `false` during setup. Read back the
   hourly rule with `HourlyState=DISABLED`. Keep the missing-signal alarm
   active. Expect a missing signal until the monitor sends a fresh metric.
2. After access and alert checks, set only `TEA_RECOVERY_ENABLED=true`
   for the authorized manual backup and drill. Check that the scheduled
   worker stays skipped. Verify the archive, replay, independent alert
   delivery and a manual monitor invocation. Return the switch to `false`
   at the end of the test window.
3. After separate approval for recurring work, update the monitor stack
   with `HourlyState=ENABLED`. Verify the live rule and delivery first.
   Enable both repository switches and check the first daily backup
   and monthly drill. A schedule trigger alone cannot prove success.
4. To stop automatic jobs, set `TEA_RECOVERY_SCHEDULE_ENABLED=false`.
   To stop manual dispatch too, set `TEA_RECOVERY_ENABLED=false`.
   Check pending and running jobs separately. Keep monitoring active
   while investigating missed backups. To revert monitor activation,
   restore `HourlyState=DISABLED` and verify the actual rule and alarms.
   Preserve stored copies and keep public admission closed on any gap.

The runner checks the archive version, database identity, checksum, freshness
and table inventory, including terms receipts. It restores in one transaction
under a restricted role and checks history references. The replay worker
requires current migrations and stable identities. Both containers have
networking disabled and share only a temporary Unix socket. The worker
receives verified event bytes through stdin and stores them only on its
private temporary filesystem. It applies `reconcile_removals` twice, checks
removed accounts and tastings, post-copy grant revocations, purge receipts,
empty sessions and unchanged unrelated records, then compares both outcomes.
A grant revoked before the copy may have been legitimately reissued. Replay
uses the restored commit position to distinguish later revocations.

The result records only the database fingerprint, archive run, verified
position and head version, digest, image ID, replay and session counts,
timestamps and duration. Any failure blocks a new result. On interruption
verify cleanup of this run's `ttd27recovery-` containers and socket volume.
Never remove another run's resources. Keep access closed while investigating.

## Activation still requires live evidence

Provision and verify the independent head publisher, restricted storage roles,
retention controls and alert route in the authorized environments. This
repository only consumes the attestation. Test the actual candidate, source
continuity, consistent snapshot counts, sequence-backed inserts, grants and
private readiness. Verify elapsed time, repeat the protected drill and
reconcile newer writes before any proposed cutover. Preserve the original
database and obtain a fresh owner decision for any traffic change.

### Release verification jobs

Keep the release controller, backup writer, drill worker and evidence
publisher separate. The [verification jobs](provider/recovery_jobs.py)
read the live backup store. They cannot create backups, attest to their
own results, change schedules or open admission. Before installation,
include `recovery_jobs.py`, `journal.py`, `monitor.py` and `storage.py` at
the job package root. Pin a separate approved job source for each operation
in the [numbered handler](provider/job.py). Use the same reviewed region,
account, database fingerprint and backup bucket across the release.

| Operation | Exact source `data` fields | Arguments before revision and configuration pins |
| --- | --- | --- |
| `verify_backup` | `bucket`, `database` | The complete [backup receipt](recovery.py) plus `decision` as the decimal GitHub maintenance run string |
| `recovery` | `bucket`, `database`, `alarm` (name), `topic` (SNS ARN) | The inspected candidate digest followed by `{"mode":"standard"}`. For first admission supply `{"prepared":"<UTC time>","decision":"<UTC time>"}` as the second argument instead. |

Use the reviewed alarm in eu-central-1 and a standard topic in the same
account. Keep the candidate out of the pinned source. It becomes known
only after private deployment. Arrange an independent publisher to read
the protected run, actual candidate, original archive creation records
and verified drill results. Preparation waits only for an absent proof
within the [published bounds](PROVIDER-BINDINGS.md#waiting-for-independent-writers).
Admission requires existing evidence. A missing publisher blocks release.

1. During preparation, confirm the fenced backup belongs to this maintenance
   decision. Publish a receipt before migration. Never add `decision` to
   the original stored backup receipt. Empty installations follow the
   separate empty-database check.
2. After private startup and again before admission, reconstruct the complete
   candidate including both setup receipts. Verify the isolated drill ran
   with the reviewed revision and image. Record the Docker image ID from
   the drill. Keep it separate from registry manifest digests. Check the
   drill's original archive run independently. A later daily backup can
   have a different run only after first admission. Repeat the drill on
   candidate or evidence drift.
3. Only this publisher can write
   `release-verification/<service>/<operation>/<subject>.json` in the
   backup bucket. Use conditional writes, preserve versions, deny deletion,
   review retention of this new prefix and require TLS, AES256 and an S3
   SHA-256 checksum. Use the current version of a unique-key JSON object
   of at most 65,536 bytes. Its S3 modification time must fall within the
   pinned observation window and be less than 25 minutes old. Refresh the
   proof after any new version or change to the inventory. Check the
   following exact fields before publishing.

| Fields | Source |
| --- | --- |
| `service`, `operation`, `revision`, `configuration`, `database` | Match the reviewed job source and database |
| `subject` | Decimal decision string for `verify_backup` or inspected candidate digest for `recovery` |
| `run`, `receipt_version` | Latest backup's 32 lowercase hex run ID and current S3 version ID of `receipts/<run>.json` |
| `retained` | Object mapping each [version reference](storage.py) to `["current", "<UTC ISO creation time>"]` or `["noncurrent", "<UTC ISO creation time>"]`. Include all retained archive generations and preserve original backup times. |
| `drill_key`, `drill_version`, `image` | Only for `recovery`. Use the latest `drills/<32 lowercase hex>.json`, its current S3 version ID and the independently verified `sha256:` image ID. |

Scope both job roles to bucket versioning, public access block, encryption
and lifecycle readback, `ListBucketVersions` for `archives/`, `ListBucket`
for `receipts/` and current object reads for those receipts and their own
verification prefix. Grant `s3:GetObjectVersion` for archive
[metadata checks](https://docs.aws.amazon.com/AmazonS3/latest/API/API_HeadObject.html).
That grant can read sensitive data. The jobs request metadata only.
Deny backup bucket writes and database access to both roles. Preparation
readers need ListBucket limited to their exact proof prefixes. Retain
the separate pinned source read and conditional nonce write. Only
`verify_backup` creates the [verification marker](SETUP-WORKER.md)
at `maintenance/<service>/<run>/verify_backup/result.json` in the
release bucket. Require one conditional write after successful verification.
This grant cannot create archive, drill or publisher evidence.

Only `recovery` needs listing and reading `drills/`, `cloudwatch:DescribeAlarms`
for the approved alarm and `cloudwatch:GetMetricStatistics` in the approved
region. Confirm the [alarm](https://docs.aws.amazon.com/AmazonCloudWatch/latest/APIReference/API_MetricAlarm.html)
is enabled, matches the settings below and reads `OK`. Require at least one
[recent observation](https://docs.aws.amazon.com/AmazonCloudWatch/latest/APIReference/API_GetMetricStatistics.html)
of the dimensionless `Fresh` metric. Every sample in the two-hour window
must equal 1. Check the publisher and actual alert delivery
separately. Verify denial of unauthorized reads and writes with the live
roles. Preserve separate evidence for expiration, restoration, rollback
and operator approval.

## Prepare and test recovery controls locally

Run from the root. The following example renders IAM documents and an hourly
monitor template with synthetic names. It never authenticates to AWS.

```sh
python3 -B deployment/recovery_setup.py \
  --bucket example-tea-backups --journal example-tea-removals \
  --parameter arn:aws:ssm:eu-central-1:123456789012:parameter/tea/backup \
  --alert arn:aws:sns:eu-central-1:123456789012:tea \
  --database "$(printf '0%.0s' {1..64})"
python3 -B -m unittest discover -s testing/deployment -p 'test_recovery*.py'
```

The `tea-backup` and `tea-drill` roles trust the protected recovery worker
for their own environments. The writer has conditional creation access to
archives and receipts. Only the drill can read the specified archive version.
Both deny deletion, retention changes and release operations. The independent
monitor needs version reads for archive metadata, receipt reads and version
listing. Treat it as sensitive. Confirm scheduled and manual subjects with
the real provider before activation.

### Prepare the independent alarm

1. Verify the account, region, existing backup bucket, database fingerprint,
   standard SNS topic and confirmed private destination. Check the estimated
   costs for the metric, alarm, notifications, Lambda and storage calls.
   Obtain approval before installing permissions, incurring charges or
   sending any test notification. The alarm can notify on creation even
   with all schedules off.
2. Inspect CloudWatch and the existing stack resources. There must be a
   single trusted producer of the dimensionless `Fresh` metric in
   `TeaTaster/Recovery` in this account and region. Stop on any other
   producer, conflicting ownership or uncertain readback.
3. Use only the `monitor` member of the rendered JSON as the CloudFormation
   template. Review a change set with `HourlyState=DISABLED` and an explicit
   `AlarmOwner`. Keep both GitHub switches off. Never recreate the bucket
   to install an alarm.

| Alarm inventory | AlarmOwner | Required check |
| --- | --- | --- |
| One verified alarm, including `Missing` from [the storage stack](recovery-storage.yaml) | `Existing` | Read its settings and topic back independently. This choice creates no alarm. |
| No matching alarm and the proposed name is free | `Monitor` | The monitor stack creates `<stack-name>-Fresh`. Check the proposed name and ARN before creation. |

Both paths require enabled actions, statistic `Minimum`, one 7,200-second
period, `LessThanThreshold` with threshold 1, missing data set to
`breaching` and only the approved topic as the alarm action. Preserve the
same owner on updates.
Changing `Monitor` to `Existing` can delete the alarm. Reject any unexpected
deletion or replacement. Verify that only the hourly rule can invoke the
monitor through EventBridge. Grant separate manual invocation only to the
authorized operator. The Lambda role cannot change alarms or topic policies.

Verify the [topic policy](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/Notify_Users_Alarm_Changes.html)
before installation. Allow `cloudwatch.amazonaws.com` only `sns:Publish`
on the exact topic with `ArnEquals` on `aws:SourceArn` for the full alarm
ARN and `StringEquals` on `aws:SourceAccount` for its account. Preserve
other required statements. The template leaves the existing topic policy
untouched. Check the monitor and recovery roles' direct publish access
separately. Verify encryption permissions if the topic uses a customer key.

### Verify delivery before recurring operation

- Check a failed recovery job with isolated inputs and a working notification
  role. Verify the immediate SNS message with the run ID and no new success
  receipt. A failure before authentication can prevent direct notification.
- Invoke the monitor manually on isolated evidence. Confirm missing or
  invalid evidence, a copy aged 26 hours, an overdue drill or a retained
  archive version aged 29 days produces `Fresh=0` and a sanitized SNS
  message. Check the age and recovery reference where available. A valid
  copy, drill and version inventory produce `Fresh=1`. A failed metric
  write triggers a direct alert attempt and fails the invocation.
- Test monitor absence separately. With the hourly rule still disabled,
  observe a healthy alarm transition to `ALARM` as data stops. Check the
  alarm history and actual receipt. [CloudWatch can evaluate older samples](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/alarms-and-missing-data.html),
  so allow for evaluation delay. A zero can keep the minimum low after a
  successful check. Do not expect another alarm notification until a new
  state transition. Verify return to `OK` with valid evidence.
- Record UTC times, redacted receipts, cleanup and the next checks. Block
  activation on missing evidence. Keep the alarm active while investigating.
  Follow [separate activation and rollback](#separate-rehearsal-and-recurring-operation).

### Backup and replay checks

The backup exports a [PostgreSQL snapshot](https://www.postgresql.org/docs/17/functions-admin.html#FUNCTIONS-SNAPSHOT-SYNCHRONIZATION)
while the exporter remains open. The inventory and [pg_dump](https://www.postgresql.org/docs/17/app-pgdump.html)
share this snapshot. The receipt includes a digest of sorted public table
counts and the ordered application migration list. Reject older formats
missing that evidence. Before replay, compare both in an empty target.
After replay, reapply the restricted grants, verify the runtime identity and
readiness, and roll back a sequence-backed insert. Destroy the temporary
cluster, including any advanced sequence. Never run this probe against
the source. No successful receipt is written if cleanup or verification fails.

For the first head of an existing source without any removals, the
[bootstrap verifier](provider/journal_verifier.py) checks the source
counter, events, identity mapping and locks. Run under a separate numbered
function and a short-lived source-bound role. Permit reading the pinned
backup reader parameter, bucket protection, event bytes and that database's
head. Permit only conditional creation of that head. Exclude permission
to write events or operate the release.

Use the direct source from the serving configuration and compare its
fingerprint with the current backup. Hold a separate migration session
with a short idle timeout. Acquire a PostgreSQL SHARE ROW EXCLUSIVE lock
with NOWAIT on the four tables in `TABLES`. Pass the backend PID, check
the negative case without locks, then preview and verify under the locks.
End the session immediately after verification. A fresh object can carry
the next second's timestamp. The writer waits once under the same fence
and rechecks the exact version. Never repeat an ambiguous write. Compare
the stored version and the source again under a fresh lock before use.
Remove the temporary role and function. This procedure never drains the
site for a release. Later drills require a fresh independent head.

The independent verifier calls `attest.publish` with a read-only UTC source
cursor, a protected source fence reader, the last backup time and the previous
head ETag and version (absent only on first initialization). Keep the source fenced for
the full comparison. Verify that the cursor is bound to the intended direct
endpoint before supplying it. The verifier checks each event byte, prohibits
a decreasing position and re-reads the written version. Give this role no
event-write or release authority. On a race or any uncertainty, keep the gate
closed and repeat verification before a drill.

For renewal, bind `PREVIOUS_VERSION` and `PREVIOUS_ETAG` in the
independently reviewed function settings. Never take either from the
event. Pin them to the last verified S3 head and permit only an If-Match
write for that head. The reader uses the old record to check the previously
verified part of the stream, even if new events have arrived. It still
requires every current event to match the fenced database. Use the same
preview, negative control, confirmation and cleanup as for the first
head. Only a fresh verified result can be used for a drill. Recurring
delivery of the pins and source lock still needs commissioning.

A failed or cancelled recovery job alerts the restricted topic. The hourly
monitor checks copy freshness, the latest drill and every archive version,
including hidden copies. A missing signal also alarms through CloudWatch.
Verify actual disposal in both stores and any provider snapshots. A lifecycle
rule or a good local check alone cannot prove disposal. Keep the original
database and block routing until the operator reconciles newer writes.
