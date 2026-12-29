# Pre-change backup worker

Use the [worker](provider/backup_worker.py) only during authorized private
preparation. Keep the release and recovery switches off during setup.
The [controller](DELIVERY.md) owns the exclusive decision, closed edge,
write fence and the subsequent independent checks.

## Trust and access

- Run one operation on an isolated disposable worker. Install the reviewed
  `backup_worker.py`, `recovery.py`, `snapshot.py`, `monitor.py` and
  `journal.py` at the package root. Pin the PostgreSQL 17 image from
  [recovery.py](recovery.py) locally before credential access.
  Use a private Docker daemon with logging disabled, a private temporary
  filesystem and a hard worker lifetime. Never share the registration
  daemon, socket, workspace, credentials or application images.
- Use the approved [backup channel](PROVIDER-BINDINGS.md#identity-and-target-matrix).
  Preserve the protected recovery workflow's exact trust restrictions.
  Verify that it can supply the worker within the controller's maintenance
  window without starting a second competing maintenance run. Keep the
  relay identity separate from the backup identity. Never let a controller,
  relay or registration role assume the backup role or decrypt the password.
  Stop if this separation or the deadline cannot be demonstrated.
- Use only the backup role's existing single-parameter read, protection
  checks and conditional writes to `archives/` and `receipts/`. Keep its
  failure alert route. The initial checks need only the backup parameter
  read. Disable SDK retries and endpoint overrides. Restrict network
  access to the direct reviewed Neon endpoint, required AWS services and
  trusted DNS. Prevent container access to worker credentials and metadata.
- Call `execute(record, args, client, account)` only after the relay
  authenticates the protected request, claims it once, confirms the
  numbered caller and checks the current source, revision, configuration,
  lock and deadline. It removes the relay dictionary and trailing pins.
  Never expose this Python function as a public or direct invocation path.
  The worker does not authenticate a caller from a payload.

## Source and results

Use the [protected source envelope](PROVIDER-BINDINGS.md#private-review-and-quota-jobs).
Pin the service, operation, revision, configuration, observation and expiry
independently. The worker receives only these fields in `data`.

| Field | Verified value |
| --- | --- |
| `mode` | `snapshot` for an existing installation or `initial` for a separately reviewed first install |
| `host` | Direct Frankfurt Neon hostname for PostgreSQL 17 database `tea` |
| `database` | Lowercase SHA-256 hex of UTF-8 `tea@` followed by that exact host |
| `parameter` | Exactly `arn` and positive integer `version` for the backup SecureString in the same account and region. Pin the current value of `TEA_BACKUP_PARAMETER` by reference. |
| `bucket` | Only for `snapshot`. Use the approved versioned private `TEA_BACKUP_BUCKET`. |

Both operations verify the backup login, default read-only transactions,
database, direct host, CA and hostname verification, server version and
restricted authority. The password stays in memory and a temporary
mode-0600 passfile mounted read-only. Recheck the current parameter version
before accepting the result.

For `backup`, pass only the decimal maintenance run string. In `snapshot`
mode the worker uses the existing consistent snapshot, dump, offline archive
inspection and owner-bound upload path. It returns the native receipt
with `decision` added only to the response. Require the independent
[verification job](DRILL.md#release-verification-jobs) before migration.
Never switch to `initial` after a backup failure.

## First installation

1. Verify the approved database is new and fenced. Obtain separate
   authorization for role setup. In the protected setup channel only,
   run the reviewed managed [provision operation](../backend/config/database.py)
   with `TEA_DATABASE=neon` and the direct `TEA_NEON_HOST`. Supply the
   owner, migration, runtime and backup password files through that
   channel. The existing `tea_owner` transaction takes the setup lock,
   provisions the managed login roles and restricts database and schema
   privileges. It grants `tea_backup` connection and public schema usage
   with a read-only default. Do not run migration or seeding. No application
   relations are needed. Check grants, membership, denied writes and TLS
   rejection before enabling the worker.
2. Separately pin `backup` and `empty` to `initial` for the same database.
   The first read-only check can return `{"empty": true}`. The controller
   must then invoke `empty` on a fresh worker with only the database digest.
   It opens a new connection, checks the system catalogs for existing
   relations across user schemas and large objects and returns `true`
   only on success. A table with zero rows also blocks initialization.
3. Keep the fence through normal provision and migration. Retire both
   initial pins. After migration check the reader grants, make a protected
   backup, run the isolated restore and verify candidate recovery before
   admission. A preflight login or empty result cannot replace these steps.

On denial, timeout, cancellation or partial upload, keep access closed.
Destroy the worker and its private daemon, preserve protected objects,
reconcile any incomplete run and verify the failure alert. Never log
exceptions, command output, raw requests, passwords or archive bytes.
Do not retry the same decision. Test locally without provider access.

```sh
python3 -B -m unittest discover -s testing/deployment -p test_backup_worker.py
```
