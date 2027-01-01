# Independent backup evidence publisher

`provider/backup_publisher.py` provides the `verify_backup` proof only. It
requires an active, fenced maintenance request and reconstructs the worker
result from the protected relay. It compares that result with the latest
versioned receipt, verifies the archive and retention inventory with the
existing recovery checks, then creates the proof once with encryption and a
checksum. It reads the published proof through `recovery_jobs.verify_backup`.
The event contains only `{"run":"<maintenance run>"}`. It cannot provide a
receipt, source, inventory or success verdict.

The numbered Lambda handler fixes its own ARN and both source pins in its
version configuration. It reads both SecureStrings from their exact
`/teawheel/jobs/<service>/` paths, checks the account, and rechecks pins before
and after publication. Grant invocation only to the independently controlled
supervisor. Grant read-only access to the pinned sources, the protected relay,
the closed edge, receipts and archive metadata; grant conditional creation
only under this publisher's `release-verification/<service>/verify_backup/`
prefix. Deny deletes and replacement. The backup worker and controller must
not be able to write that prefix. An IAM policy and live positive and negative
permission tests are still required; an event payload is not authentication.

Package this module with `relay.py`, `recovery_jobs.py`, `source_records.py`
and their transitive `journal`, `monitor`, `storage`, `costs` and other
imports, plus a compatible AWS SDK. The existing job package does not yet
include this handler or its dependencies. Pin and review the resulting bundle
and execution role before installing it. Its trigger must run within the
maintenance request and backup proof deadlines.

The inventory reconstructs original archive times from matching current
versioned receipts. If a retained archive generation has no matching receipt,
it stops and needs an independent retention reconciliation. It never uses an
S3 upload time as the original backup time. A write that succeeds but cannot
be read back is an uncertain outcome: keep the evidence and lock for
reconciliation rather than retrying or replacing the proof.

This component does not publish candidate recovery, restore, journal, monitor,
traffic, readiness, inspection or launch-checklist evidence. Those producers,
their independent source identity and their delivery paths remain required
before release activation. Synthetic tests do not establish live access,
latency, isolation, recovery or availability.

## Candidate recovery publisher

`provider/recovery_publisher.py` publishes candidate-bound recovery proof. It
is a separate numbered Lambda with a pinned recovery source, account, release
and inspection buckets, edge ARN and canonical host. Its only event input is a
run ID. It reads the protected inspection request for correlation, the current
release state and closed edge, a separate inspector record, the current
Lightsail deployment and registry, backup receipt and archive inventory,
restore drill, and recovery alarm and metric. It rejects missing, stale or
changed inputs and reads its conditional proof back through the existing
`recovery` job. A successful conditional write followed by a failed readback
requires reconciliation; it must not be blindly retried.

The independent inspector must conditionally write an encrypted, checksummed,
versioned object at `inspections/<service>/recovery_identity/<run>.json` in
its own protected bucket. Its exact object fields are `scope`, `service`,
`revision`, `configuration`, `run`, `request_version`, `manifest`, `identity`,
`restore_image`, `observed` and `expires`. Scope is `host`. `identity` is the
complete inspected candidate identity with the three serving image digests,
the successful provision and migration image digests, configuration, manifest
inputs, current service version and the verified CI build proof. The separate
inspector must independently establish those values, the CI archive to registry
association, private readiness, the source and configuration, and the exact
restore image ID. It must not merely copy a request or accept a caller verdict.
The request contributes correlation only. `restore_image` is the inspected
Docker image ID, not a registry manifest digest. Timestamps are UTC epoch
seconds with a maximum five-minute lifetime. The publisher independently
rechecks the current service version and registry association; it cannot prove
that the inspector performed its checks from the record alone.

Give only the independent inspector write access to this prefix. The publisher
needs read-only access to the release records, inspector record, Lightsail
service and registry, closed edge, backup and drill metadata, CloudWatch alarm
and metric, and the exact recovery source parameter. Its only write is
conditional creation of its own candidate recovery proof. The controller,
worker and dispatch caller must not write inspector or recovery proof records.
Define and independently test those real IAM boundaries, event delivery,
account binding and private-data handling before installation. The inspector
producer, its independently verified source records, routing and proof of
these permissions are not supplied by this component. Its absence blocks the
publisher. The publisher's standard proof is still checked by the existing
reader against the stricter first-install timing window when applicable.
