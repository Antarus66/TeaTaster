# Disposable worker supervision

Install `worker_runtime.handler` on four independent numbered functions.
The supervisor, watchdog, inventory reader and cleanup verifier use the
`tea-worker-` prefix and the exact suffixes `supervisor`, `watchdog`,
`inventory` and `cleanup`. None may write a release decision, change an
execution role, write a plan or clear a release lock.

The independent inventory reader captures the running host's single
attached disk and network interface before termination. The watchdog
writes a conditional, checksummed termination receipt. Restrict each
write to its producer. The cleanup verifier reads both pinned versions,
checks the same instance and accepts only explicit resource-not-found
responses for the disk and interface. IAM denial or absence of evidence
leaves cleanup uncertain.

Create a unique profile and role named
`tea-worker-<operation>-<32-character token>` for each plan. Never reuse
it. Pin the reviewed policy digest via `TEA_WORKER_POLICY_SHA256` for the
supervisor, inventory and cleanup functions. Verify this policy before
and after creating the launch claim. The only policy is the inline
`SingleRun` document. Require the exact denial statements in
`worker_cleanup.deadline` in addition to the reviewed scoped grants.
Explicitly deny resource attachment, identity changes and role chaining.
Deny all use at and after the approved expiry. Check the policy again
after expiry. Verify effective denial separately in AWS before commissioning.
Do not infer revocation from instance termination or session duration.
Verify no other identity can modify the role or attach resources.
Keep enough time between the access cutoff and the relay deadline for
the final independent checks.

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
sides of the claim. Registration requires an open gate with a matching
public predecessor or a verified [manual baseline](MANUAL-BASELINE.md).
Maintenance requires a fresh relay request and matching closed gate.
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
lock changes and independent cleanup refusal. A manual predecessor
alone does not authorize workers. Provision
and verify the independent plan writer, function and template permissions,
isolated bootstrap, event routing, backup watchdog for process failure,
resource inventory and alert delivery on disposable resources first.
Measure the full lifetime and cost. Preserve all uncertain locks.
