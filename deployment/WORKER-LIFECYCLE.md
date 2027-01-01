# Disposable worker supervision

`worker_cleanup.verify` checks a pinned independent inventory and watchdog termination receipt, rechecks the release lock and supplied live gate readback before and after the AWS reads, requires credential expiry, and accepts only exact EC2 not-found errors for each inventoried volume and network interface. IAM must restrict inventory and receipt writes to independent observers; the worker, supervisor and candidate must not write them. An independent issuer must establish a complete resource inventory and the latest possible role-session expiry after the host can no longer issue credentials. These issuers and their live policy proofs are not supplied by this module. Passing synthetic checks alone cannot establish completeness or credential revocation.

The watchdog now conditionally writes and reads back the versioned termination receipt. The cleanup runtime takes protected receipt and inventory pins. `worker_cleanup.capture` is an unwired inventory primitive: its independently implemented policy reader must prove no resource attachment, detachment or role chaining and return an effective access deadline enforced by policy. It requires the terminated instance still to expose exactly one disk and one network interface; missing or ambiguous observations block cleanup. Instance-profile credentials are not bounded by the role's maximum session duration, so that setting cannot establish this deadline. Until the independent policy reader, observer runtime, proof of inventory completeness and IAM isolation are implemented and tested, keep cleanup uncommissioned.

The `supervision` package contains two entry points through
`worker_runtime.handler`. Install it only on separately authorized,
numbered `tea-worker-supervisor` and `tea-worker-watchdog` functions.
Each receives an empty event. Neither may write a release decision,
change an execution role, write a plan, or clear a release lock.

## Protected inputs

The independent installer binds the exact function ARN, plan key,
version and digest in `TEA_RUNTIME_VERSION_ARN`, `TEA_PLAN_KEY`,
`TEA_PLAN_VERSION` and `TEA_PLAN_SHA256`. Use the release bucket,
service, revision, configuration and source pin settings from the
[operation map](PROVIDER-BINDINGS.md#refresh-the-reviewed-source-pins).
Registration reads the preparation review and `TEA_EDGE_ARN`.
Maintenance requires its own preparation source and
`TEA_REQUEST_VERSION`. Any caller-supplied field blocks execution.

Store each immutable plan under
`workers/<service>/<run>/<operation>/plan.json`. Bind the account,
service, run, operation, revision, decision and lock versions, unique
client token, integer issue and expiry times in UTC seconds, launch
template ID and positive numeric version string. Pin `template_sha256`
to the canonical digest of the complete reviewed launch template data.
Reject templates with an unreviewed AMI, startup code, credentials,
network rules or runtime. Use an operation-specific instance profile
and a private subnet. Verify routing, restricted egress, access to the
required endpoints, disk encryption, termination policy and cost before
writing a plan. The runtime checks a subset of those fields and the
digest. It cannot authorize its own template.

## Operation

Start the watchdog first. Only the watchdog writes `ready.json`.
Only the supervisor creates `claim.json`. Both objects are conditional,
encrypted, checksummed and versioned. The supervisor checks the owner
decision, release and recovery slots and operation context on both
sides of the claim. Registration requires a public predecessor and open
gate. Maintenance requires a fresh relay request and matching closed gate.
An existing claim or ambiguous launch stops retries.

The watchdog uses the [EC2 client token filter](https://docs.aws.amazon.com/AWSEC2/latest/APIReference/API_DescribeInstances.html),
account, service, run, operation and [AWS launch template tags](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/launch-instances-from-launch-template.html)
to identify exactly one instance. It continues after a lost ready
response or a lock change. At expiry it requests termination once and
requires a terminated readback. A separate cleanup check must confirm
that no storage, network access or usable credentials remain. Termination
alone cannot approve the business operation or release the lock.

## Outstanding live checks

The synthetic rehearsal covers both principals, registration and
maintenance preconditions, duplicate claims, uncertain writes, timeouts,
lock changes and independent cleanup refusal. The current service lacks
a verified public predecessor. Do not start workers there. Provision
and verify the independent plan writer, function and template permissions,
isolated bootstrap, event routing, backup watchdog for process failure,
resource inventory and alert delivery on disposable resources first.
Measure the full lifetime and cost. Preserve all uncertain locks.
