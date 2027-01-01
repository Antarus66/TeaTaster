# Disposable setup worker

Use [setup_worker.execute](provider/setup_worker.py) only inside a protected,
one-use preparation worker. Keep the release disabled until you verify the
relay, network isolation, credential delivery, cleanup and failure controls.
The module has no public entry point and grants no authority.

## Before execution

1. Under the protected release lock verify the owner dispatch, reviewed
   revision and configuration, current closed gate, propagation, writer
   drain and verified pre-change backup or independent empty-database
   evidence. Follow the [migration review](HOSTING.md) for 0032. Keep the
   lock and stop writes until the controller reconciles the result.
2. Use a fresh Linux amd64 host for each operation. Restrict its worker
   directory `/run/tea-setup` to the worker user with mode 0700. Use a
   dedicated Docker daemon at `/run/tea-setup/docker.sock` and the trusted
   CLI at `/usr/bin/docker`. Never reuse the registration host, daemon or
   credential store. Disable swap, core dumps, tracing, interactive access
   and raw SDK or daemon diagnostics. Destroy the host on every exit,
   including a crash or timeout.
3. Load only the exact API image from the independently verified trusted
   CI archive into the empty setup daemon. Compare the archive and API ID
   against the reviewed build. Reconcile the registration evidence that
   connects this ID to the versioned Lightsail label and registry digest.
   The Docker config ID and registry manifest digest can differ. The
   worker independently checks both with Docker and Lightsail. Alone,
   those checks cannot prove the connection between the two digests.
4. Preconfigure the isolated `tea-setup` network. Enforce egress at the
   host firewall for the approved DNS resolver and direct Neon endpoint
   on TCP 5432 only. Deny metadata, host services, Docker sockets, AWS
   APIs, other databases and peer containers. Check these denials from a
   disposable container before releasing any credential. A named Docker
   network by itself provides no such restriction.
5. The relay authenticates the job and independently reads the latest
   protected source. Verify the exact operation, target, request digest,
   service, revision, configuration, run, arguments and lifetime. Claim
   the service, run and operation once in durable protected storage before
   any execution. Require verified provision success for that run before
   migration. The worker's local exclusive file adds a same-host replay
   check only. Never accept caller-provided source data or retry an
   uncertain result.

## Verify the preceding operations

For `provision` and `migrate`, pin exactly these fields in the protected
`data.relay` object before removing it for worker execution.

| Field | Verified value |
| --- | --- |
| `bucket`, `edge` | Same release bucket and closed gate store ARN as the drain job |
| `registry_digest` | Registry digest of the reviewed API image |
| `locations` | Same independent observation sites as the drain job |
| `sources` | Map of preceding operation names to [relay.digest](provider/relay.py) of each complete approved source record, including its relay settings if present |

Pin `drain`, `backup` and exactly one of `empty` or `verify_backup`. For
`migrate` also pin `provision`. Build the records in that order. Rebuild
dependent pins after a change. The relay takes the stage, run, gate digest,
database fingerprint and the original 32-character lowercase hex drain
challenge before the three worker arguments below. Supply the same challenge
on submit and poll. The challenge selects protected evidence. It does not
give permission to run a job.

Use the prefix `maintenance/<service>/<run>/` in the release bucket.
Give the setup relay and matching disposable worker only `s3:GetObject`
on the following additional keys for that run. Preserve the existing
owner, version, checksum, encryption and write restrictions.

| Prefix | Required objects |
| --- | --- |
| `drain/<challenge>/` | `request.json` and `result.json` |
| `backup/` | `request.json`, `claimed.json` and `result.json` |
| `empty/` for a first installation | `request.json`, `claimed.json` and `result.json` |
| `verify_backup/` for a snapshot | `result.json` |
| `provision/` for migration only | `request.json`, `claimed.json` and `result.json` |

Only the [independent backup verifier](DRILL.md#release-verification-jobs)
may conditionally create `verify_backup/result.json`. Allow it a single
`s3:PutObject` with AES256, SHA-256 and `If-None-Match: *` after verification.
The marker binds the exact receipt digest, decision run, database, revision,
configuration, source and completion time. Setup needs no archive access.

The relay verifies the same decision and lock versions, closed gate and
ETag, database, revision and configuration. It checks the drain observation
within 60 seconds of its request and each completed worker step within its
original 180 seconds. The active decision must still be valid. Migration
requires the matching provision label, registry digest, Docker image ID,
challenge, worker claim and successful result. The relay pins the contents
and versions of the earlier objects and checks them around the one-use claim,
execution and result. A missing, changed or conflicting object blocks the
operation. Measure the extra reads against the live timeout before activation.

## Worker inputs

Call `execute(record, args, client, account)` after removing the relay's
own settings. Supply the verified 12-digit AWS account and a trusted
factory for bounded, single-attempt Frankfurt SDK clients. Use no endpoint
overrides. Supply exactly three strings in `args`.

- The assigned `:<service>.api.<positive version>` label.
- The corresponding Lightsail `sha256:` digest.
- The positive decimal owner dispatch run ID.

Use the [private job record](PROVIDER-BINDINGS.md) with `service`,
`revision`, `configuration`, `operation`, `observed`, `expires` and
`data`. Use integer UTC epoch seconds. The relay must enforce the shorter
of its lease and the source lifetime. The worker limits execution to
300 seconds or source expiry, with up to 10 seconds for forced removal.
Set an independent hard deadline on the host. Include only these data fields.

| Field | Verified source |
| --- | --- |
| `host` | Direct Frankfurt Neon hostname for database `tea` |
| `database` | Lowercase SHA-256 of UTF-8 `tea@<host>`, matching the protected recovery identity |
| `image_id` | Full `sha256:` Docker config ID from trusted CI for this revision |
| `references` | Exact name-to-reference map for this operation |

Each reference contains only `arn` and positive integer `version`.
Use a distinct SecureString at
`arn:aws:ssm:eu-central-1:<account>:parameter/teawheel/database/<NAME>`.
Give the worker identity `lightsail:GetContainerImages` for registry
readback, `ssm:GetParameters` for its exact parameter set and only the
necessary decryption permissions. Deny registration, gate changes, release
decisions and unrelated secrets. Isolate the relay's storage rights.

| Job | Required names | Database identity |
| --- | --- | --- |
| `provision` | `BOOTSTRAP_PASSWORD`, `MIGRATE_PASSWORD`, `RUNTIME_PASSWORD`, `BACKUP_PASSWORD` | `tea_owner` |
| `migrate` | `MIGRATE_PASSWORD` | `tea_migrate` |

The worker checks current versions before decryption is used and again
after execution. Only the expected credentials pass through the attached
stdin stream. The fixed container program places them in owner-only
files in a private, memory-backed `/run/secrets`. The container receives
no host mounts, AWS identity, Docker access or password environment
variables. Use harmless canaries to verify that no credentials appear
in traces, diagnostics, container inspection, histories or receipts.

## Database behavior and failure handling

Check direct verify-full TLS, PostgreSQL 17, database, session and effective
role and public schema before writes. Provision uses the existing role
functions inside one transaction under the backend advisory lock.

Use the existing provider credential for `tea_owner` only. On the Neon
provisioning path, the worker and backend accept the provider's `npg_`
format with at least twelve suffix characters. This checks format only.
Verify the account and the pinned parameter version separately. Keep the
32-character minimum for migration, runtime, backup and local initialization.
Never copy the owner password into an application setting.

[Neon rejects precomputed password verifiers](https://neon.com/docs/manage/roles#manage-roles-with-sql).
The client binds the role and password separately over TLS. A temporary
invoker function constructs the nested password statement on the server.
It accepts only the three restricted roles. It runs with the owner's
existing rights. The worker drops the function after each use. Keep
nested statement tracking and SQL logging off for this operation. Stop if
the logging checks fail. Use synthetic values to check statement history
and failure reporting. Recheck provider diagnostics separately.
After commit, test each login and its effective privileges before migration.

Migration checks the full pending plan under the same session lock as
the backend migration and seed. Only the independently verified empty
installation can run the original forward migrations on a fresh schema.
The relay verifies the evidence before handing off to the worker. The
worker inspects the actual schema. Keep admission closed for first-install
recovery verification.

A populated schema must have exactly one record of
`0032_remove_obsolete_teawheel` and consistent history known to the
candidate. Automatic upgrades allow an empty plan or forward, atomic
migrations that add only nullable Boolean, integer, text, date-time or
UUID columns. Only the built-in field classes with `null=True` and
optional `blank` pass. Stop before applying any step if the plan includes
defaults, constraints, indexes, replacements, data changes, removals or
unknown operations. Rehearse other changes on an isolated copy and obtain
a preservation decision before a separately reviewed upgrade.

Review the seed, application behavior and writer drain separately. The
plan check covers Django migration operations only. Never edit history,
reverse migrations automatically or restore a snapshot over newer writes.

Only a zero exit, completed cleanup, matching current versions and
unchanged registry binding return `True`. The worker also rechecks
migration history and rejects pending migrations after setup. Any
exception, expiry, lost response or cleanup problem leaves the result
unverified. Keep admission closed, retain the consumed request and
reconcile the actual database, grants and protected records before a new
owner decision. A timeout can follow a committed transaction. Never
infer a setup receipt from a serving image.

Run `python3 -B -m unittest discover -s testing/deployment -p test_setup_worker.py`
for isolated worker checks. Before activation verify real direct TLS,
isolated role grants and denial, repeated setup, relay authentication,
expiry, credential rotation and host destruction on isolated inputs.
Keep production migrations and release dispatch separate.
