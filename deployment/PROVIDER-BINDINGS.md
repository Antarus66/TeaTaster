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
| tea-prepare | prepare.yml or deploy.yml → protected-release.yml | Invoke matching numbered prepare Lambda |
| tea-admission | deploy.yml → protected-release.yml | Invoke matching numbered admission Lambda |
| tea-backup | recovery.yml → protected-recovery.yml | Read backup parameter and bucket safety settings, create encrypted archives and receipts once, notify recovery topic and hold the backup coordination record |
| tea-drill | recovery.yml → protected-recovery.yml | Read safety settings, receipts, versioned archive and journal with verified head, create encrypted drill receipt once, notify recovery topic and hold the drill coordination record |

Keep TEA_RELEASE_ENABLED, TEA_RECOVERY_ENABLED and
TEA_RECOVERY_SCHEDULE_ENABLED off during setup. Check that HourlyState
defaults to DISABLED. Follow the [drill runbook](DRILL.md#separate-rehearsal-and-recurring-operation)
for manual rehearsal, separate activation and rollback.
Verify TEA_AWS_ACCOUNT, TEA_REGION (eu-central-1) and TEA_ROLE_ARN
per environment. Pair TEA_CONTROLLER_VERSION_ARN with its immutable
function version. For recovery check TEA_BACKUP_BUCKET, TEA_NEON_HOST
and TEA_ALERT_TOPIC. Verify that TEA_SERVICE and TEA_RELEASE_BUCKET
match the controllers. Check the [separate coordination policies](DRILL.md#interrupted-preparation)
and their cancellation behavior before granting access to live data. Scope TEA_BACKUP_PARAMETER to backup access and
TEA_REMOVAL_BUCKET to drill reads. A variable name alone grants no access.
Check the 03:17 UTC daily backup and first-of-month 04:17 UTC drill
independently of the hourly monitor. The monitor may read versions and
receipts, publish the restricted metric and notify the topic. Treat its
version access as sensitive. Preserve independent missed-run detection.

Use tea_owner for setup only, tea_migrate for schema changes, tea_runtime
for application DML and tea_backup for read-only extraction. Require direct
verify-full connections and verify database identity before any write.
Before supplying credentials, record a private review of who can read
service descriptions, deployment history and logs. Lightsail returns
environment values in its service and deployment APIs. Treat access to those
responses as access to the credentials they carry. Verify the account's
effective permissions, including inherited access, and check that workflow
output, logs and errors omit secret values. Use harmless values for any
credential path that the review cannot establish. A separate Lightsail
deployment is optional. Record the evidence, account, service and revision.
Set `credential_access_review` to the SHA-256 digest of this reviewed record
in the protected controller configuration.

## One-click release binding

Keep the top-level `Deploy production` workflow name and its `deploy.yml` path.
Allow this caller in the prepare role as well as the existing `Prepare release`
caller. Preserve the environment, actor, protected main and reusable workflow
claims. The admission role continues to accept only `Deploy production`.

For activation, install independently reviewed numbered prepare and admission
controllers and the matching relay package. Pin the protected workflow files
from the merged revision in the controller and independent authority job.
The GitHub reader needs the repository Variables permission set to read-only
to check the release switch. It also needs read access to run jobs.
Bind each environment to its own role ARN and numbered controller ARN.
Verify the exact controller and relay versions and effective permissions
before setting `TEA_RELEASE_ENABLED` to `true`.

### Inactive job inventory

Use `provider/stage_jobs.py` for the one-time setup inventory only.
Package it as `__main__.py` with `provider/tea_host/operations.py` as
`operations.py` and an independently verified protected-main `job.zip`
at the ZIP root. Verify the complete ZIP digest after transfer. Run it
with Python 3, the reviewed Boto3 runtime, `--account`, the numbered
`--sdk` layer ARN and the reviewed job ZIP `--sha256`. The default
operation reads the expected account, per-function parameter bindings,
controller SDK layer and current functions. It does not evaluate all
effective IAM permissions.

Only `--create-missing` creates functions. It never updates an existing
function or publishes a version. On uncertain submission, repeat the
read-only inventory first. Check for configuration drift, invocation
policies, aliases and triggers independently. Do not bind a controller
to an unnumbered function. Installing the reviewed code, immutable
settings, numbered versions and scoped caller policies is a separate
commissioning step. Never use job execution as an installation test.

## Controller and evidence

Verify the installed layer and ZIP independently of the caller. The only
request fields are owner, action, run, candidate, revision and ci.
Read the protections, workflow hashes, push and dispatch from GitHub with
independent read-only access. Reject missing or contradictory evidence.
Keep registration on an isolated worker with no evidence or edge rights.

Scope the seven evidence policies to one service in a separate private
versioned bucket. Only initialize may create state, after proven closure.
Prepare and admission conditionally replace state and create decisions.
Prepare reads the previous candidate to check the serving deployment and
creates immutable candidates and inspection requests. It cannot read or
write launch proofs. Admission reads candidates and proofs and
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

## Test role trust before you grant access

Use this procedure only after the owner approves the four roles and the
identity checks. Keep release, recovery and scheduled recovery disabled.
Do not start a production job to test access.

1. Check the protected main revision and the successful CI run.
2. Check the workflow hashes and the exact trust documents for all four roles.
3. Use the environment name as the role name. Use the root IAM path.
4. Check the account and Frankfurt region in each environment.
5. Check that the roles have no resource permissions.
6. Start each manual check on main with the inputs in the table.
7. Wait for each check to finish before you start the next check.

Use the same full main SHA for all four checks. Stop if main changes.

| Workflow | Environment | Inputs |
| --- | --- | --- |
| Prepare release | tea-prepare | revision = main SHA, maintenance = false, identity_only = true |
| Deploy production | tea-admission | revision = main SHA, candidate = identity-only, operation = check-identity |
| Protected recovery | tea-backup | operation = check-backup |
| Protected recovery | tea-drill | operation = check-drill |

Each run title must start with `tea identity`. Check the environment and
the SHA in the title. Check that the identity step ran successfully.
Reject a skipped step, a rerun or a run of any operational job.

The [probe](identity_probe.py) requests one GitHub identity token per job.
It sends the token only to the Frankfurt endpoint of AWS STS.
Each request specifies a 15-minute session with an explicit deny for all actions.
The probe discards the credentials. It does not use them to access resources.

For each job, require the matching role, subject and audience.
Require three HTTP 403 responses with the AWS error code `AccessDenied`.
Require all four positive results and all twelve denials for the same configuration.
A missing role can also cause a denial. A denial alone cannot prove isolation.

Record the revision, time, run links and results in the private record.
Never save tokens or returned credentials. Check the AWS audit events.
Test resource permissions separately with harmless data.
Keep controller invocation disabled until the numbered targets pass review.

When you edit the probe, copy its exact text into both protected workflows.
The workflow check compares each copy with the source file.
The jobs use inline code to avoid a repository checkout.

[GitHub identity tokens](https://docs.github.com/en/actions/reference/security/oidc)
and [AWS role sessions](https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRoleWithWebIdentity.html).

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
comparison has no unplanned changes. Never start an operational job to test setup.

## Single-repository source

From the clean review commit, run
`python3 -B deployment/provider/package.py --release-bundle /new/private/path`
with a new directory outside the checkout. The fifteen ZIPs separate the
controller, provider layer, operation jobs, pin reader, CI reader,
numbered installer, three workers,
[worker supervision](WORKER-LIFECYCLE.md), two independent
[recovery publishers](PUBLISHERS.md), the [traffic and activity checks](TRAFFIC-PUBLISHER.md)
and the [private inspector](INSPECTOR.md).
Verify every hash against a separate build of that revision. Discard an
incomplete directory. The manifest is written last and grants no release
authority. Supply the reviewed SDK and isolated worker runtime separately.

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

Site binds service and region, the edge store ARN, configuration with the credential access review digest,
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

## Execution time

Size the prepare controller's temporary disk for the compressed archive,
all three extracted images and the contract at the same time. The first
protected rehearsal build exceeded 512 MB before extraction. Check the
actual candidate against the configured capacity before registration.
Use the [binding inventory](BINDING-INVENTORY.md) to compare a clean
build with the account. A generic IAM resource placeholder cannot prove
permission on a numbered function. Test the actual target separately.

Install matching controller and layer versions. Use the Lambda
[remaining time](https://docs.aws.amazon.com/lambda/latest/dg/python-context.html)
for each invocation. Limit work to the earliest of that timeout, the
25-minute workflow decision and the reviewed manifest expiry. The last
180 seconds are for failure handling. A longer CLI wait cannot extend
any of these limits.

Before consuming a dispatch, require more than 180 working seconds for
preparation or 120 for admission. Check the time again after review.
Allow a full 180 seconds before a maintenance request or private start.
Allow 23 seconds for each checked SDK request and 30 for a GitHub read.
The permanent opening check also budgets for the readback, receipt and
two lock writes. The final writes still require conditional success.

These checks cannot interrupt a provider call already in progress.
Use an independent watchdog. On failure, stop forward work and use the
remaining invocation time for closure. A missing readback, expired
review or uncertain job can prevent a complete drain. Verify closure,
locks and data independently. Never free a slot on a timer.
Rehearse both slow and successful operations with isolated inputs before
installation. Measure end-to-end execution and closure time in the real
environment. Keep access closed if either exceeds its budget.

## Private review and quota jobs

Build `JOB` from [package.py](provider/package.py) and independently
review its digest and all source hashes. The entrypoint is
[`job.handler`](provider/job.py). Use one numbered target per operation
and caller. Use the controller matrix above. Restrict invocation
to the corresponding controller execution role with IAM. Lambda receives
the controller ARN in the request for matching only. It cannot authenticate
the caller from that value. Deny direct invocation by the workflows.

Supply these protected settings for each version.

| Setting | Required value |
| --- | --- |
| `TEA_JOB_VERSION_ARN`, `TEA_CONTROLLER_VERSION_ARN` | Exact numbered job and caller ARNs in the same Frankfurt account |
| `TEA_JOB_OPERATION`, `TEA_SERVICE` | One supported operation and the reviewed service name |
| `TEA_REVISION`, `TEA_CONFIGURATION_SHA256` | Reviewed Git revision and `release.digest` of the deployed configuration |
| `TEA_JOB_SOURCE_ARN`, `TEA_JOB_SOURCE_VERSION`, `TEA_JOB_SOURCE_SHA256` | SecureString under `/teawheel/jobs/`, positive parameter version and SHA-256 of the UTF-8 bytes of its value |
| `TEA_RELEASE_BUCKET` | The approved private versioned evidence bucket |

The protected record contains exactly `service`, `operation`, `revision`,
`configuration`, `observed`, `expires` and `data`. Use integer UTC epoch
seconds. Set a short validity period appropriate to the observation. Have
an independent operator verify and refresh the source before it expires.
Read the latest parameter on each call and compare its version and digest
with the approved values. A replacement invalidates the old pin. Review
and publish new numbered versions before using new inputs. For all jobs
below except `reviewed`, append the active manifest revision and configuration
digest to the listed arguments. Reject cross-release records before access.

| Operation | Arguments | Required independent data and result |
| --- | --- | --- |
| `reviewed` | Full revision | The reviewed controller manifest, including the same expiry and configuration, approved prices and non-preview notices. Return that manifest after validation. |
| `allowances` | None | Current storage, compute and transfer measurements with integer `used`, `projected` and `limit` values. Return the checked meters to the controller for alert handling. |
| `alert` | `release.digest` of the nonempty warnings | The matching independent `meters` and a pinned Frankfurt SNS `topic` ARN. Recompute the warnings and send only meter names and levels. |
| `credentials` | Rotation label and `release.digest` of the complete reference map | `credential_version` and `references` matching the protected profile. Compare every latest parameter ARN, version and SecureString type before returning true. |

Grant only the alert role [SNS Publish](https://docs.aws.amazon.com/sns/latest/api/API_Publish.html)
on that one topic. Verify its subscription and independently confirm actual
receipt. A message ID proves only acceptance by SNS. On missing confirmation
or unexpected levels stop preparation. Never send test traffic from CI.

Install the matching provider layer with these jobs. The credential job
uses [GetParameters](https://docs.aws.amazon.com/systems-manager/latest/APIReference/API_GetParameters.html)
in groups of up to ten with decryption off. Its role needs that action only for the referenced
parameters. Grant decryption solely for the approved job record. Verify
effective denials on the application keys. Never record the returned
ciphertext. This verifies version metadata. Keep application access,
actual rotation, secret delivery and credential access review separate.

For replay protection allow only encrypted, conditional
[PutObject](https://docs.aws.amazon.com/AmazonS3/latest/API/API_PutObject.html)
under `job-nonces/<service>/<operation>/`. Require `If-None-Match: *`
and AES256. Deny replacement, deletion and access to release records.
Verify bucket ownership, versioning and public access blocks before use.
The claim stores only a request digest. A failed read consumes the nonce.
Retain markers beyond the request lifetime and check storage costs before
activation. Requests must be younger than 30 seconds at entry and completion.
Bound the job timeout below the controller's 20-second read timeout and
measure real latency. An invalid request, replay, provider error or response
over 65,536 bytes yields no success receipt. Do not retry automatically.

## Refresh the reviewed source pins

Use the protected installer after successful CI for the selected revision.
Keep the following authorities separate. Verify effective permissions
and test denials before installing a target.

| Principal | Scope |
| --- | --- |
| Operation observer | Create or refresh only its own encrypted `/teawheel/jobs/<side>/<operation>` record after a fresh observation. No access to the review or installer. |
| Independent reviewer | Check the selected protected push, protected workflow files, configuration, approved prices and expiry. Compare each source with independent evidence. Write only the encrypted `/teawheel/reviews/<service>` approval. |
| Pin reader | Read only the exact review and 29 job parameters with decryption. No writes, role changes, job execution, candidate or application credentials. |
| Installer | Apply the complete checked pin set to the corresponding reviewed job versions. Keep caller, execution role, package and workflow policy outside source control by the observers. No authority to create reviews or evidence. |
| Dispatch and candidate | No write access to any review, source, pin, version or release policy. |

The independent review contains only `service`, `revision`, `configuration`,
`expires` and `sources`. Key each source by `p/<operation>` for preparation or
`a/<operation>` for admission, each with a positive
integer `version` and the lowercase `sha256` of the exact parameter bytes.
The 16 preparation and 13 admission sources implement 19 operations.
For the ten shared operations, write identical bytes to both paths.
Each side has its own version and IAM restriction.
Use the reviewed manifest expiry for the review. All observations must
cover that expiry. The independent reviewer must obtain the actual evidence
before approving any digest. Never derive the approval from the caller.

Run the reader from a trusted copy of the deployment directory using
`python3 -B -m provider.source_pins`. Supply `--account`, `--service`,
`--revision`, `--configuration`, `--after` (the successful CI completion
second) and `--through` (the required release deadline in UTC epoch seconds)
from protected installer settings. Exclude credentials and raw evidence
from logs. Discard output on a nonzero exit. Never fall back to old pins.

The reader checks the latest version, bytes, identity and freshness of
each record and rereads the independent review before returning the two
operation maps. It cannot grant permissions, refresh observations or
approve a candidate. Recheck the review version, deadline and installed
bindings before activation. Each job independently checks its pin again on
use. A failed refresh or changed source blocks the release. The reader
alone does not provision the observer, reviewer or installer.

## Numbered installation

1. A separate reader runs [review_gate.refresh](provider/review_gate.py)
   with the protected GitHub reader, exact revision and required UTC deadline.
   Read the two environments and the push before and after the source refresh.
   Supply the dedicated pin reader over an authenticated channel. Its
   `read_sources` call receives only revision, CI completion second and
   deadline. Fix the account, service and configuration on the reader.
   Retain its own limited identity. Do not copy GitHub or pin-reader
   credentials into the installer.
2. Independently validate the setup settings. Pin account, service, bucket,
   revision, configuration digest, workflow digests, next positive numeric
   versions and the two reviewed package hashes. For each function, supply
   the `numbered.runtime` digest of the approved runtime, ordered immutable
   layers and network configuration. Check the actual layer bytes first.
   Supply the readback of each encrypted profile's version, controller ARN
   and complete job map. Include the two public identity fields described
   under [registration](#registration-and-local-rollback) only in the
   prepare installer settings. Never trust a profile from the candidate.
3. Use [numbered.install](provider/numbered.py) with those settings, an
   authenticated callback to the CI reader and the regional Lambda client
   with alternate endpoints and SDK retries disabled. Preview first. Use
   `apply=True` only with isolated setup authority, verified IAM and a
   serialized installation. Keep old numbered permissions separate. The
   installer can set the environment and publish versions on pre-staged
   code. It cannot change code, profiles, roles, triggers or grants.
4. An uncertain update stops installation. Repeat the complete readback
   before proceeding. Check the exact published versions and the review
   after every interruption. A missing version, unexpected version or
   changed digest blocks activation. Only a separate binding authority
   may expose the matching pair of controllers to GitHub. Verify both
   allowed invocations and cross-role denials before enabling release.
   An installer result alone grants no permission or release approval.

## Maintenance and inspection jobs

The [dispatch table](provider/job.py) covers all 19 operations in the
controller matrix. These are source packages. Verify installation, caller
isolation, timing, independent observations and recovery before activation.
Keep the release switches off if any proof or publisher is unavailable.

Build the SDK runtime separately from the source ZIPs. Pin and test a
compatible [Boto3 CRT installation](https://docs.aws.amazon.com/boto3/latest/guide/quickstart.html)
on each target architecture. CloudFront KeyValueStore requires
[SigV4A and version 2 session tokens](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/cloudfront-function-restrictions.html).
Use regional STS. Test actual signing from both controllers, the relevant
jobs and each disposable worker.

### One maintenance request

1. Bind the latest protected record to one operation. In `data`, include
   the [backup](BACKUP-WORKER.md) or [setup](SETUP-WORKER.md) fields and
   a separate `relay` object. Set its `bucket` to the release bucket and
   `edge` to the approved store ARN. For setup also supply
   `registry_digest`, drain locations and the predecessor source pins in
   `relay`. Verify the association of the protected
   CI archive, Docker image ID and registry manifest independently. Stop
   on an unknown association. Never substitute one digest for another.
2. The controller submits and polls with the run ID, digest of the closed
   gate and its ETag, database fingerprint and operation arguments. The
   [relay](provider/relay.py) checks the active decision, lock version and
   current closed gate. Use the prefix
   `maintenance/<service>/<run>/<operation>/`. Only the relay creates
   `request.json`. Allow it to read the decision, lock, request and result.
   Limit [ListBucket](https://docs.aws.amazon.com/AmazonS3/latest/API/API_ListObjectsV2.html)
   to the exact result prefixes. Require versioning, owner checks, AES256,
   checksums and conditional creation. Deny deletion and replacement.
3. Launch a disposable worker from a trusted supervisor on request creation.
   Bind the run independently. Install only the matching `SETUP` or
   `BACKUP` ZIP. Extract it into an empty protected directory on the
   reviewed worker. Use `python3 -B -m maintenance_worker` from that directory.
   Supply the pinned job settings above except the controller ARN, plus
   `AWS_REGION` and `TEA_WORKER_RUN`. Do not accept arguments from an event.
   Verify the exact execution role before launch. Only the matching worker
   may create `claimed.json` and `result.json`. It reads its own request,
   lock, decision, gate and protected source. Scope any database, registry
   and archive permissions separately. Never extend GitHub trust to a
   supervisor or give the relay database access.
4. The worker claims once before execution. It rechecks the context and
   request version before returning proof. The controller polls for up to
   180 seconds. Enforce the earliest of request, source and dispatch expiry.
   Destroy the host on success, error or timeout using an independent
   watchdog. A lost response can mean a job started. Keep the durable lock
   and edge closed. Reconcile requests, running processes, database state
   and backups before manual recovery. Never retry a claim or clear a lock
   from elapsed time alone.

### Waiting for independent writers

On activation, the prepare controller conditionally creates
`releases/<service>/inspection-requests/<run>.json` with the revision,
deployment, manifest digest, service version, serving identity digest,
expected candidate digest and issue time. Give the inspection supervisor
read access to that prefix. Check the decision and lock and reconstruct
the live identity independently. Never derive success from this request.
Install the event routing and observe real delivery before releasing.
The request role cannot write the inspection results.

Give the appropriate preparation readers exact-prefix listing rights to
their own inspection or release-verification result paths. Only an empty
listing can signal that a writer is pending. A bad value, unexpected key,
permission failure or timeout blocks preparation. Allow at most 60 seconds
for backup proof and a shared 180 seconds for inspection after activation.
Verify the controller has enough remaining time for closure. A hard timeout
leaves the lease for reconciliation. Admission never waits for future
evidence. Follow the [first-install sequence](DRILL.md#first-installation)
when the pre-change database was independently verified empty.

### Closure and independent evidence

For each closure append a fresh 32-character hex challenge directory to
the drain prefix. Configure `database`, at least two distinct `locations`
and `relay`. An independent observer must read the request and verify
the same closed gate, database and lock. After the issue second collect a
503 from every configured location and check actual writers and active
jobs. Only the observer may create the corresponding result. Bind
`request` to the canonical request digest, `version` to its S3 version,
`observed` to the UTC epoch second and include the actual `database`,
`locations`, `active_writers` and `running_jobs`. Require empty lists for
both activity checks within 60 seconds. Repeat after failure even if the
gate is unchanged. An uncertain worker blocks release of the lock.

| Reader | Independent source and timing |
| --- | --- |
| [Private start](provider/inspection.py) | Check service size, host and deployment through the Frankfurt Lightsail API. Only the prepare controller starts a deployment. Poll for up to 180 seconds under the closed gate. |
| [Inspection history](provider/inspection.py) | Supply current versioned records below `inspections/<service>/<operation>/`. Produce observations at activation, before candidate storage. Bind setup receipts to the three serving images. Bind readiness and compatibility to the identity that also includes provision and migration. |
| [Recovery](provider/recovery_jobs.py) | Publish `release-verification/<service>/verify_backup/<run>.json` before backup verification and `release-verification/<service>/recovery/<candidate>.json` before recovery checks. Verify archive versions, inventory, restore drill and the active alarm independently. |
| [Edge checks](provider/edge_jobs.py) | Pin the host and store. For smoke also pin the release bucket. Verify anonymous denial while closed and the guest journey during opening. |
| [Authority](dispatch.py) | Use the read-only GitHub credential reference, approved workflow pins and reviewed environment settings. Reconstruct the owner decision in the admission job. |

The protected infrastructure must supply the supervisor and watchdog,
independent evidence publishers, restricted [staff client and signer](STAFF.md)
and separate role grants. Rehearse denial, latency, role isolation and
teardown with the edge closed. Offline tests cannot substitute for these
checks.

## Registration and local rollback

Run [registration_identity.issue](provider/registration_identity.py)
in a separate, restricted setup process with a trusted OpenSSL 3 binary,
no tracing or debug logging and the serialized setup slot. Supply clients
from one reviewed Frankfurt session with endpoint overrides and retries
disabled, the approved account, private IPv4 address and release deadline
less than 23 hours away. Restrict creation to the two exact encrypted
parameters under `/teawheel/worker/`. Verify the key and ticket names
are free and that no previous worker or controller can read the new
values. An ambiguous response or existing value requires reconciliation.
Never overwrite the previous attempt or rerun the issuer blindly.

The worker alone reads `registration-tls`. Only the worker and preparation
controller read `ticket`. Independently verify the key pair, endpoint,
expiry and parameter versions. Supply the returned public certificate
as base64 DER in `settings.profiles["tea-prepare"].certificate_der`
and its `certificate_sha256` alongside it. Pin the same digest in the
encrypted worker profile. Only the numbered prepare function receives
`TEA_WORKER_CERTIFICATE`. The client checks the certificate, hostname
and validity through the release deadline before reading the ticket.
Do not install an extra trust layer or change global TLS defaults.
Revoke access and remove only the reconciled disposable credentials
after teardown. Test denial for the expired worker before reusing names.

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
    python3 -B -m unittest discover -s testing/deployment -p test_private_jobs.py

Review the complete source list before trusting digests. The build returns
bytes in memory and prints only digests. The tests use local socket pairs, loopback TLS and simulated cloud clients. They do not prove network reachability or live IAM.
Retain approved bytes and their digests separately. If a candidate differs,
discard it and restore the prior verified controller and layer pair in a
clean directory. Recheck imports, disabled dispatch and the version pin.
For installed versions revoke new invoke rights first and restore only the
previously reviewed numbered target and its matching configuration.

## Reduce the cost of each release

A merge runs CI. For a normal release start the
[production workflow](../.github/workflows/deploy.yml) on main once.
The same run prepares and admits the selected build after checks pass.
Use [manual preparation](../.github/workflows/prepare.yml) for a separate
maintenance decision or compatible reversal. Later merges do not start a
deployment.

While a worker or proof is pending,
the controller waits 3, 6, then at most 12 seconds between polls. Private
startup starts at 5 seconds and uses the same ceiling. Each poll checks the
current gate. Keep the checks at transitions, the original deadlines, the
failure reserve and the single submission. A slow reply near the deadline
can time out. Never resubmit the write to compensate.

In an offline first-install example with synthetic job delays, controller
KeyValueStore requests fell from 564 to 336. Simulated duration rose from
540.15 to 556.05 seconds. Worker and observer costs are additional.
Measure actual requests, NAT bytes and window length before changing the
budget. Do not treat this example as evidence of live savings.

### Private S3 route

After verifying the empty network and before connecting workloads, use
[storage_route.py](storage_route.py) offline with the reviewed Frankfurt
account, VPC, **private** route table, evidence and backup buckets and one
`--role` per authorized workload role name. Save the rendered template
outside Git. Use separate approval for a change set containing only one
S3 gateway endpoint. Leave the default VPC and transit table untouched.
A [gateway endpoint](https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-s3.html)
can carry same-region S3 traffic without a NAT processing charge. Other
egress still requires the temporary network. No fixed savings are assumed.

Check all existing subnet consumers first. Adding the route can interrupt
open connections and will block other regional S3 access, including image
layers or bootstrap downloads from unlisted buckets. If required resources
or roles are missing, stop before installation. Verify the effective IAM
and bucket restrictions independently. Check the S3 prefix-list route,
TLS, a permitted synthetic upload and read, blocked cross-bucket and
unlisted-role access and the NAT byte counters. Never weaken a bucket
policy to use this route. On failure drain work, remove only the endpoint
stack, verify the original routes and recheck connectivity and cost.
