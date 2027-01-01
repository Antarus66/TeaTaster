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
