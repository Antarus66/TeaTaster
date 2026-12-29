# Verify private deployment bindings

Use [delivery](DELIVERY.md) for controller duties and [recovery](DRILL.md)
for restoration. Local rehearsal never grants production authority. Keep
the account manifest, raw observations and secrets outside
this checkout. One operator reconciles provider changes against readbacks.

## Identity and target matrix

All four jobs use GitHub Actions OIDC with STS audience, exact repository
and owner IDs, main ref, environment subject, calling workflow name and
reusable workflow ref. Verify the actual subject format before enabling.
Release additionally binds the owner's actor ID. Scheduled recovery relies
on protected main and the recovery workflow checks manual callers.
The [IAM GitHub claim table](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_iam-condition-keys.html)
lists the rendered GitHub-specific keys for initial trust. Session policies
must not depend on those keys being forwarded. Stop on any unsupported
claim, unexpected issuer, wildcard trust or failed negative control.

| Environment | Caller → reusable workflow | Sole operational scope |
| --- | --- | --- |
| tea-prepare | prepare.yml → protected-release.yml | Invoke matching numbered prepare Lambda |
| tea-admission | deploy.yml → protected-release.yml | Invoke matching numbered admission Lambda |
| tea-backup | recovery.yml → protected-recovery.yml | Read backup parameter and bucket safety settings, create encrypted archives and receipts once, notify recovery topic |
| tea-drill | recovery.yml → protected-recovery.yml | Read safety settings, receipts, versioned archive and journal with verified head, create encrypted drill receipt once, notify recovery topic |

Keep TEA_RELEASE_ENABLED, TEA_RECOVERY_ENABLED and
TEA_RECOVERY_SCHEDULE_ENABLED off during setup. Check that HourlyState
defaults to DISABLED. Follow the [drill runbook](DRILL.md#separate-rehearsal-and-recurring-operation)
for manual rehearsal, separate activation and rollback.
Verify TEA_AWS_ACCOUNT, TEA_REGION (eu-central-1) and TEA_ROLE_ARN
per environment. Pair TEA_CONTROLLER_VERSION_ARN with its immutable
function version. For recovery check TEA_BACKUP_BUCKET, TEA_NEON_HOST
and TEA_ALERT_TOPIC. Scope TEA_BACKUP_PARAMETER to backup access and
TEA_REMOVAL_BUCKET to drill reads. A variable name alone grants no access.
Check the 03:17 UTC daily backup and first-of-month 04:17 UTC drill
independently of the hourly monitor. The monitor may read versions and
receipts, publish the restricted metric and notify the topic. Treat its
version access as sensitive. Preserve independent missed-run detection.

Use tea_owner for setup only, tea_migrate for schema changes, tea_runtime
for application DML and tea_backup for read-only extraction. Require direct
verify-full connections and verify database identity before any write.
Check parameter access with harmless markers first, including history,
workflow output, logs, service descriptions and failed requests.

## Controller and evidence

Verify the installed layer and ZIP independently of the caller. The only
request fields are owner, action, run, candidate, revision and ci.
Read the protections, workflow hashes, push and dispatch from GitHub with
independent read-only access. Reject missing or contradictory evidence.
Keep registration on an isolated worker with no evidence or edge rights.

Scope the seven evidence policies to one service in a separate private
versioned bucket. Only initialize may create state, after proven closure.
Prepare and admission conditionally replace state and create decisions.
Prepare writes candidates. Admission reads candidates and proofs and
writes smoke and approval records. Individual submitted, verified, bursts
and observations writers each own only their folder. Never initialize on
a failed read. Deny deletes and bucket changes to all seven identities.

Run from the root with Python 3.12.

    python3 -B -m unittest discover -s testing/deployment -p test_provider_bindings.py
    python3 -B testing/deployment/workflows.py

The first command renders synthetic targets and checks pinned policy
snapshots. Inspect each changed statement before refreshing any digest.
Neither command proves effective permissions. Test real allow and deny
cases against isolated resources before enabling the relevant job.

## Record and reverse

Record UTC time, operator, scope (local, isolated provider or candidate),
revision, configuration digest, workflow and package digests, role and
target references, expected and actual decisions, expiry, cost approval,
rollback reference and unresolved checks. Record only redacted summaries
here. Recheck after drift. A local pass cannot close a provider check.

On partial setup keep admission closed, stop newly enabled triggers,
revoke new role trust and grants, rotate exposed versions and compare
readbacks to the last verified configuration. Preserve the journal,
backups, evidence, lock and independent alerts. Confirm a repeat
comparison has no unplanned changes. Never dispatch to test setup.

## Single-repository source

Build deployment/provider/tea_host only from an independently reviewed
revision. Install it as a separate Lambda layer. The runtime checkout and
the application images cannot select a layer. Keep its approved digest
and version in a protected operator record. Check both again on rollback.

The current adapter supports only classic branch protection on a personal
repository with one writer, mandatory PRs, strict GitHub Actions checks
and enforced administrators. It rejects additional rulesets, paginated
writer responses, unexpected environment rules and other writers. Confirm
reviewer unavailability independently before choosing this fallback.
Do not weaken other protections to fit this profile.

Pin TEA_PROFILE_ARN and TEA_PROFILE_VERSION to an encrypted parameter
under /teawheel/ in the controller account and region. Bind the profile
to controller ARN, service, bucket, reviewers_unavailable and github
parameter reference. Each reference has an exact arn and numeric version.
Limit the GitHub credential to read-only metadata, contents, checks,
Actions, environments and administrative readbacks for this repository.
Never put the credential or raw profile in a workflow or build output.

## Protected operations

Site binds service and region, the edge store ARN, canary-reviewed config,
credential_version and the private jobs map. Never put secrets in config.
The secrets entry contains parameter references grouped by origin, api and
journal. Require a live credentials check before reading these. Confirm
session renewal and access to Lightsail history before use.

Supply exactly the common operations and the operations for the selected
controller in each `jobs` map. Admission handles both publication and rollback.
Both controllers need `drain` and `fenced` for emergency closure.

| Controller | Required operations |
| --- | --- |
| Both | `reviewed`, `allowances`, `alert`, `credentials`, `observe`, `fenced`, `drain`, `setup_receipt`, `ready`, `recovery` |
| `tea-prepare` only | `backup`, `empty`, `verify_backup`, `provision`, `migrate`, `private_start` |
| `tea-admission` only | `compatible`, `authority`, `smoke` |

Before reading the GitHub token or making any release change, the adapter
checks the entire map and fixes the selection for that invocation. Each
value must be a numbered Lambda ARN for a `tea-job-` function in the
controller account in `eu-central-1`. A missing, extra or malformed entry
blocks setup. Independently verify that each target exists and implements
the intended operation. Several operations can share one target only if
they require the same authority. Keep preparation writes inaccessible to
admission.
Restrict each target to the expected caller and operations through IAM
and target validation. Do not rely on the payload for authentication.

A synchronous request contains service, operation, controller, args,
nonce and issued (UTC epoch seconds). Return request (release.digest of
the full request), observed (UTC epoch seconds) and result. Require fresh
independent reads, a finite review expiry, no execution retries and
idempotent mutation by run and operation. Never echo secrets. Verify
timeouts against real jobs before installation. If the required job
does not exist or cannot finish within the bound, leave access disabled.
CloudFront readback checks the store version around the admission read.
See [GetKey](https://boto3.amazonaws.com/v1/documentation/api/latest/reference/services/cloudfront-keyvaluestore/client/get_key.html)
and [DescribeKeyValueStore](https://boto3.amazonaws.com/v1/documentation/api/latest/reference/services/cloudfront-keyvaluestore/client/describe_key_value_store.html).

## Registration and local rollback

The prepare layer streams three files to a single disposable worker over
TLS. Pin the private host and certificate_sha256 and give this worker
one 64-character random hex ticket via a versioned parameter reference.
Use a fresh worker, ticket and empty daemon per attempt. Limit transport
to the private network. The trusted launcher must supply a prebound private listener and a server
TLS context with the reviewed certificate and key. Call
`receiver.serve_once(listener, context, service, ticket, destroy)`. It
accepts one private peer, closes the listener, requires TLS 1.2 or newer
and passes the session to `receive`. The client checks
the server certificate. The receiver checks the one-use ticket before
loading any image. Limit network ingress to the controller separately.
The controller closes the connection on every registration outcome.
The worker calls the teardown callback once on normal exit or a handled
failure. Enforce an independent hard lifetime and destruction after
abrupt termination. A local callback cannot cover a killed process.
No persistent listener or background job is installed by local tests.
The worker owns Docker and restricted Lightsail registration. Keep both
out of the Lambda layer. The controller reads the registry independently.

Run these from the root to inspect digests and repeat isolated checks.

    python3 -B deployment/provider/package.py
    python3 -B -m unittest discover -s testing/deployment -p test_provider_layer.py
    python3 -B -m unittest discover -s testing/deployment -p test_worker_ingress.py

Review the complete source list before trusting digests. The build returns
bytes in memory and prints only digests. The tests use local socket pairs, loopback TLS and simulated cloud clients. They do not prove network reachability or live IAM.
Retain approved bytes and their digests separately. If a candidate differs,
discard it and restore the prior verified controller and layer pair in a
clean directory. Recheck imports, disabled dispatch and the version pin.
For installed versions revoke new invoke rights first and restore only the
previously reviewed numbered target and its matching configuration.
