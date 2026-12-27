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
workflow on protected main. Scheduled drills run monthly. No app or cloud
credentials enter either offline container.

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
