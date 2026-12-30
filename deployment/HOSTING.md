# Prepare Tea Wheel for managed hosting

See the [www.teawheel.com preparation checklist](DOMAIN.md) for the planned host,
mail routing and sign-in callbacks. These values still need verification.

## Setup checkpoint

On 29 December 2026 the public repository Antarus66/TeaTaster, ID
451509933, owner 7629380, required current PR checks on main. The rule
also applied to administrators. [Verification](../openspec/changes/deploy-lightsail-neon/verification.md)
records the passing and blocked merges. Recheck the sole writer, exact
GitHub Actions checks, branch rules, environments, billed usage and latest
push before each release. Stop if either numeric ID changes or trusted
workflow protection is missing.

The [operator record](operator.json) contains the approved public fields.
The registered office matches the Czech [ARES record](https://ares.gov.cz/ekonomicke-subjekty-v-be/rest/ekonomicke-subjekty/29629594)
for the operator. Recheck the office and trade registration before release.
Recheck domain renewal pricing and taxes. Verify both mailboxes inbound
and outbound. A null field blocks use as a public profile. Use synthetic
inputs for rehearsal.

The agent checks the signed-in AWS, Neon and DNS identities and the common
EU region, existing resource tags, previous configuration and effective
quotas. Save this evidence outside the checkout. The prior bare-domain
certificate does not establish www coverage. Keep the existing Route 53
zone undelegated. Retain DNS, mail and automatic DKIM rotation at
Český hosting. Follow the [website procedure](DOMAIN.md#website-record-change). Neon has
an owner role only. No CloudFront distribution or Lightsail service exists.
Ask the owner only for provider challenges, legal decisions or specific
cost and access authorization. Retry read-only inspection after a challenge.
Reuse exact matches, stop on a conflicting name, preserve unrelated records
and do not create or resize anything when scope or cost is unresolved.

Budget one Lightsail Small, 0.5 shared vCPU and 1 GB, at the planned $15 per
month, with Neon Free PostgreSQL 17. Check offers, regional availability,
CloudFront, S3, DNS, domain renewal, staff verification, monitoring, Actions
storage and taxes before any purchase. The overall monthly ceiling is $25.
Keep the separate $20 AWS warning. It excludes external suppliers.
Do not enable paid overages. Roll back only changes recorded in the protected
checkpoint. Close admission before restoring an earlier configuration and
preserve every database and recovery object.

### Restarting a setup session

Read the GitHub repository, branch and environment settings in the browser,
or use the authenticated CLI with these read-only commands. Keep provider
identifiers and any private output in the protected session.

```sh
gh api repos/Antarus66/TeaTaster --jq '[.id,.owner.id,.default_branch]'
gh api repos/Antarus66/TeaTaster/branches/main --jq '[.commit.sha,.protected]'
gh api repos/Antarus66/TeaTaster/actions/permissions
gh api repos/Antarus66/TeaTaster/environments --jq '.environments[].name'
aws sts get-caller-identity --query Account --output text
aws lightsail get-container-services --region "$TEA_REGION" --query 'containerServices[].{name:containerServiceName,size:power,nodes:scale}'
```

In Neon, verify the project owner, plan, database version, region and
connection limits before reviewing roles. In the domain console, verify the
zone owner and current records. Record only the resource purpose, current
state and planned differences in a restricted checkpoint. Resume each item
by reading it again. A challenge pauses that operation. No cost approval
means no purchase. Reuse an exact match, stop at a name collision and
verify the result after each authorized change. Keep unrelated records intact.

## Continuous verification

Require **Tea Taster CI**, retaining **Frontend architecture** during migration.
The required check examines six independent results including browser journeys,
live v2 contracts, both backend modes, upgrades, deployment drills, hosted
Linux boards and workflow policy. All changes run on PRs, merge groups and
main. Only newer PR runs cancel earlier runs. CI uses read-only ephemeral
Ubuntu 24.04 hosts with full history. It cannot request OIDC. Diagnostic
uploads contain synthetic board PNGs for two days. The three amd64 image
archives from main expire after three days. Trust only a completed push run
with all checks passing. Compare the billing dashboard against job durations,
artifact sizes and retention after the first real PR. No CI success opens access.

The six jobs share the work across independent runners.

- Workflow integrity checks frontend architecture, formatting, lint and
  types, then runs the browser privacy policy and rollback rehearsal on
  its own machine, isolated from the restore drills.
  Frontend architecture runs unit tests, two offline Storybook
  workers, the board comparisons, the production build and coverage checks.
  Run `npm run verify:frontend` locally to check both parts in order.
- Live API contract runs the first browser shard after checking both flag
  states. Browser runs the second shard, repeats the flag-on cases and
  checks the full account journey on a fresh stack. Each shard has its own
  database and verifies its results against current test discovery. Both
  jobs must succeed. See the [browser guide](../frontend/verification/README.md#integration-checks).
- Containers and recovery runs three groups in separate disposable projects.
  Database access and offline backup, removal replay and retention, and startup
  and restore each keep their internal order. All groups must finish and
  succeed before the final images are built. Deployment, backups and
  production recovery still use the same exclusive maintenance lock.

## Database and worker checks

Before the first managed migration, confirm the target database and
inspect its current schema and migration history with read-only access.
[Migration 0032](../backend/tea/migrations/0032_remove_obsolete_teawheel.py)
can delete tastings attached to obsolete TeaWheel publications. Its
deletion query does not distinguish test data from user data.

- For an empty database, record the empty state and verify the fresh
  installation against the new catalog.
- For an existing installation with 0032 pending, keep writes stopped.
  Check the existing publications and linked tastings, including archived
  and trashed records. Include current versions if the old composition
  will be replaced. Verify the backup and rehearse on an isolated copy.
  Compare tasting, sharing and history records before and after the
  migration. Stop if records would be lost or their status is unknown.
  Resolve preservation with the owner before running on the real database.
- For a database that already applied 0032, verify the recorded history.
  Do not repeat the removal or change the migration record manually.

Compose uses the local database. A managed job needs TEA_DATABASE=neon and
a direct TEA_NEON_HOST with a verified CA and hostname. The backend refuses
a pooler or an incomplete profile. Each worker checks pending migrations
and connectivity on boot with three bounded attempts. The API container
tests GET /healthz on loopback every five seconds. The worker serves this
path outside Django without a query. It does not assert database health.
Keep operational routes private. For a fresh internal readiness check run
`python -m config.probe` inside the API container on demand and during
release inspection. A failed check blocks admission. Never replay a write
in response to a failed health check.

The production API owns /var/lib/tea-removals in a separate named volume
with mode 0700. Preserve this across database recovery and never delete
production volumes with Compose down -v. Keep the independent journal in
restricted S3 for Neon. Disposable local tests use their own volumes.

Review found no change to product serializers, owner isolation, access
checks, API media, CSRF or callback behavior. The startup check only reads
migration metadata and closes connections. Setup still holds the existing
advisory lock. Transactional writes and their retry policy are unchanged.
The failure path reports setting names only. Test database outage, TLS
rotation, real wake and idle behavior on the intended service before launch.

## Owner decisions

For bootstrap and recovery, the owner dispatches **Prepare release** for a reviewed main revision.
Pin the last eligible successful main push by its full SHA. Verify the run,
seven jobs, both artifact IDs and both digests. A green preview has no
deployable image archive. Never use a PR build or substitute a newer SHA.
The selected build must belong to the history of the dispatch commit.
The dispatch commit must remain on protected main. Check the reviewed
workflow hashes on the build, dispatch and current tip. An unrelated merge
can proceed without delaying the selected build. If history or workflow
trust changes, stop and repeat the review. The identity-only checks still
use the exact current main SHA.

Preparation begins a maintenance window that can cover the entire private
verification period. Verify a fresh pre-change recovery point before migration.
Keep the candidate private until the owner separately starts **Deploy production**
for that exact candidate. Reject stale, missing or different evidence. Rollback
requires another owner decision, validated compatibility and reconciliation
of newer writes. Never replace the database in place.

## Deployment on merge

Leave the repository variable `TEA_AUTO_DEPLOY` unset for the first release.
Set it to `true` only after successful public smoke, the verified open gate,
a public state with its matching approval record, and a review of actual
costs and downtime. Keep `TEA_RELEASE_ENABLED` on. Do not duplicate these
repository variables in environments. The controller checks both switches
and rejects runs queued before activation or a switch change.

Before activation verify the updated workflow pins, numbered controllers,
provider job packages, read permissions and role trust in
[provider bindings](PROVIDER-BINDINGS.md). Verify independent publishers
produce current inputs for each revision, including the exact revision in
the protected job settings, reviewed notices, current monthly projection
including earlier releases, backup and live observations. Static first-run
records cannot approve subsequent commits.

Every owner merge queues **Deploy production** on the resulting main push.
No production credentials are available to the job that verifies the PR
and waits up to 90 minutes for that commit's CI. Each run prepares privately,
waits up to 60 polls for independent evidence, then publishes the same
candidate. The admission controller rechecks the evidence, tests public
access for up to 120 seconds and records the result. A failed check blocks
publication. A failure during maintenance can leave the site closed.

GitHub queues up to [100 pending runs](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#example-queueing-multiple-pending-runs).
Monitor cancelled and failed runs. Each merge keeps its own SHA. An older
commit cannot replace a newer release. A direct push, tag, unmerged PR,
rerun or expired artifact cannot authorize maintenance.

To stop automatic changes set `TEA_AUTO_DEPLOY` to `false`. Check the gate,
lock, migration, backup and last successful revision before recovery.
Stopping cannot undo a write already in progress. For rollback leave
automation off and use the owner procedure above. Reconcile all failed
attempts before a new launch. Never reuse an earlier decision.

## Interaction evidence

Use `node testing/deployment/test_burst.cjs PORT` against a disposable
local gateway with the tasting page already compiled to exercise five
simultaneous visits on desktop and phone, plus the timeout case. It accepts
only a loopback port and emits no candidate measurements.

Use testing/deployment/burst.cjs with a restricted JSON input on stdin
on the private HTTPS origin. Set origin, candidate (SHA-256), region, run
(unique 32 lowercase hex), device (desktop or phone), state (awake or
suspended) and storageState containing only the short-lived tester cookie.
Keep the tester cookie outside source and logs. Independently confirm the
database state for each run, waiting beyond the idle window before every
cold burst. Do not warm the origin with probes. Each burst creates five
fresh contexts. Collect at least four bursts per group and keep every result,
including errors. Match run IDs to protected observations in performance.py.
The nearest-rank p75 must be at most 2500 ms in each group with zero errors.
Record separate synthetic save latency, cleanup, CPU, RSS, errors, restarts,
region and transfer against the same candidate. A local run grants no approval.

## Enablement remains blocked

PR checks can run without cloud access. **Keep release, recovery and
recurring recovery disabled.** The GitHub issuer and the four main-only
environment destinations are configured. They grant no deployment rights.
Check existing storage and notification settings before any setup. Verify
the roles, numbered controllers and jobs, disposable worker, recovery
delivery and closed edge before enabling each path. Follow
[delivery](DELIVERY.md) and the [recovery activation procedure](DRILL.md#separate-rehearsal-and-recurring-operation).
Preview notices yield no eligible image archive. The first public document release needs the approved
versioned public.json and matching source snapshots in both images.

Before enablement the agent reads the owner and repository IDs, protected
ref, audiences, reviewer availability and permissions back from the provider.
Confirm the approved region in the restricted environments tea-prepare,
tea-admission, tea-backup and tea-drill. Pin the approved reusable workflow
identity in AWS trust. Check that the OIDC subject is unique to this
repository and environment, audience is sts.amazonaws.com, owner and actor
are correct for release roles, and the trusted ref and caller cannot be
substituted. Test denied assumptions with synthetic inputs. Restrict changes
to workflow definitions and protected environment variables. If the provider
cannot enforce that boundary leave TEA_RELEASE_ENABLED, TEA_RECOVERY_ENABLED
and TEA_RECOVERY_SCHEDULE_ENABLED unset. Branch protection alone does not establish this trust.

Set TEA_REGION, TEA_AWS_ACCOUNT and the individual TEA_ROLE_ARN in each
protected environment. The two release roles may invoke only their own
reviewed, version-qualified TEA_CONTROLLER_VERSION_ARN. They cannot modify
the function or the edge directly. Each controller must independently load
the GitHub run by ID, verify the protected push or owner dispatch, repository, actor,
triggering account, revision, attempt and maintenance decision and bind
immutable evidence and role policies. The Actions payload is a lookup hint.
Do not allow the caller to supply trusted observations. The provider layer,
IAM bindings and real denial tests remain setup dependencies. The controller
and cloud tests use simulated provider responses. Review the
[offline package and policies](DELIVERY.md) before installation.

The controller owns a persistent conditional lock keyed by target, plus a
unique consumed decision ID. Keep admission closed on an interrupted lease
and require operator reconciliation before unlocking. A separate admission
role can open only the private deployment it freshly inspected. Compare the
downloaded artifact SHA-256 with the protected push run before extracting
regular files into an isolated folder. Use verify_archive to validate the
exact file set, checksums and image IDs before registering immutable service
versions. Never execute release-archive code under admission credentials.
Use fresh protected receipts from independent sources with release.decision
and all four performance groups. Keep the prior compatible rollback manifest.

Using TEA_SECRET_SOURCE=lightsail is a separate, explicit credential channel
for the API. Only the exact API input names prefixed TEA_INPUT_ are accepted.
The [optional server flag credential](../docs/feature-flags.md) follows
that same channel. Omit it for an offline release with all flags disabled.
Never supply it to the browser, setup, retention or recovery processes.
No privilege from bootstrap, migration or backup belongs on the serving node.
Secrets in deployment history, stale credentials and journal access are live
blockers. Verify historical read restrictions, CloudTrail and logs with
canaries. Check both the controller and the private-start inspector.
Both can read the service configuration. Stop if the provider exposes
secrets to an unapproved identity or to a log.

Follow the [journal procedure](JOURNAL.md). Use one versioned SecureString
per entry in the journal group. Give only the API container the six
`TEA_JOURNAL_` inputs. Replace the three fixed AWS session inputs together.
Reject a reference shared with any other input. Follow the [authority key procedure](JOURNAL.md#protect-the-authority-key)
before you create or use the issuer key.
Verify the [signing helper](https://docs.aws.amazon.com/rolesanywhere/latest/userguide/credential-helper.html)
version and both published SHA-256 values when you update the image.
Run a private delivery check across session expiry, then test replacement
and revocation. Check that the previous identity cannot start a session.
Confirm that an interrupted delivery leaves a pending event. Retry it
and compare the bytes before you approve release.

## Recovery jobs

Use recovery-storage.yaml only after cost authorization. It creates private
versioned storage with SSE-S3 encryption, TLS-only access, an alarm and no
automatic destruction on stack removal. Use a separate bucket for the
independent removal journal. Archive keys are unique and conditional. Current
copies enter expiration after day 27 and noncurrent data after one more day.
Both steps can [round up to midnight UTC](https://docs.aws.amazon.com/AmazonS3/latest/userguide/intro-lifecycle-rules.html).
The hourly monitor flags any remaining archive version aged 29 days. S3
processing is asynchronous. Verify actual deletion of every generation
and reconcile with the applicable retention obligation before public use.

Configure TEA_BACKUP_BUCKET, TEA_NEON_HOST and TEA_ALERT_TOPIC in both
recovery environments. Set TEA_REMOVAL_BUCKET only in tea-drill. Set
TEA_BACKUP_PARAMETER only in tea-backup. This variable names the single
SecureString that the backup writer may read. Keep its value out of GitHub. Use an independently generated URL-safe
32 to 128 character password. Provision the restricted tea_backup role through
the setup path with BACKUP_PASSWORD, grant read access after migration, and
verify the effective grants. Permit PutObject on new archives and receipts,
bucket protection checks and failure notification. Deny deletes, policy
changes and access to other parameters. In the drill role allow only list,
read the specific versions, write drill results and publish a failure. Never
grant access to the production database to the restore role.

The daily job runs at 03:17 UTC. The monthly isolated restore runs at 04:17
UTC on the first. Rehearse a backup and restore with the protected workflow
with only `TEA_RECOVERY_ENABLED=true`. Leave `TEA_RECOVERY_SCHEDULE_ENABLED`
off and the independent hourly rule disabled until the separate
[recurring operation decision](DRILL.md#separate-rehearsal-and-recurring-operation).
A valid versioned receipt records the database
fingerprint, time, size, PostgreSQL version, tables, S3 version and SHA-256.
The writer checks the [upload response](https://docs.aws.amazon.com/AmazonS3/latest/API/API_PutObject.html)
for SSE-S3, version and checksum. The monitor verifies
[archive metadata](https://docs.aws.amazon.com/AmazonS3/latest/API/API_HeadObject.html)
and receipt checksums. The drill checks the [downloaded version](https://docs.aws.amazon.com/AmazonS3/latest/API/API_GetObject.html)
and refuses missing or different encryption metadata. Read back real objects
with the intended roles before relying on these checks.
No dump enters Git or Actions artifacts. Mount the backup credential only
in a private temporary file. The job reports only a sanitized failure.

Schedule monitor.handler hourly in AWS independently of GitHub. Give it
BACKUP_BUCKET, DATABASE_FINGERPRINT and ALERT_TOPIC plus read-only access to
receipt records and archive metadata, publish permissions to the selected
topic and write permission for the recovery metric. Check the Fresh alarm
on a missed job, a copy aged 26 hours or more and an overdue drill.
Follow the [drill runbook](DRILL.md) for the separate removal bucket,
independent head publisher, freshness and replay. A protected drill
validates archive readability and restores only inside a newly created
non-networked PostgreSQL container. Complete candidate-specific
[reconciliation](../docs/privacy/recovery.md), consistent snapshot counts,
sequence writes, permission and readiness checks before any cutover.
No automatic restore to the original database is supported.

## Launch handoff and promotion

Review the [launch handoff](../openspec/changes/deploy-lightsail-neon/verification.md)
and [open items](../openspec/changes/verify-public-launch-readiness/follow-up.md)
before enabling any protected job. The Browser job includes the twelve
localized registration-to-erasure journeys. Containers and recovery tests
the restricted timer, isolated privacy restore and managed recovery code.
All use disposable records. Repeat these checks on each candidate.

Run each cleanup action separately with `python -m config.retention` and
one of `preview`, `sessions`, `deliver` or `expire`. Follow the
[retention procedure](../docs/privacy/retention.md) for scheduling.
Use `TEA_JOB=retention`, the production settings module, the canonical
origin and the direct Neon configuration. Mount only the runtime password
at `/run/secrets/RUNTIME_PASSWORD`. Never reuse the API environment.
The job rejects `TEA_INPUT_` variables, backup credentials and extra
secret files. Supply the journal group, `TEA_REMOVAL_BUCKET` and
`AWS_DEFAULT_REGION=eu-central-1` only for managed `deliver` and `expire`.
Omit them for `preview`, `sessions` and standalone Compose. Verify access
to the independent removal journal before enabling expiration. Disable every timer during recovery.

Use the [launch scope](../openspec/changes/verify-public-launch-readiness/coverage.md)
for applicable controls. Keep the public profile in preview while a needed field
or permission is unverified. In operator.json, businessDisclosure explicitly
records the selected profile. The approved business profile uses applicable
and requires all three register fields once the public address is approved.
An inapplicable decision requires its own review and omits the entire trio
from legal inputs. A missing address never changes the decision. Both
profiles require the six core fields, including working contact routes. Keep private details and provider receipts outside Git.

After confirming public contact delivery, operator details and rights,
review the effective notice version and public profile together. Verify the
legal builder against the same public environment with its release option.
Run `python3 -B deployment/promotion.py` from the reviewed checkout. It
prints the public profile fingerprint for complete, non-preview inputs.
An offline run exits nonzero because it cannot be a trusted production build.
After approval, the authorized administrator sets TEA_REVIEWED_PROFILE to
that fingerprint as a repository variable. Only the first protected main
push for the expected repository can upload images. A new notice, identity
or contact change invalidates this review. A passing PR or preview still
builds all three images without issuing a release artifact.

For both staging and admission, re-inspect the three live image digests.
Read the provision and migrate receipts independently from protected job
history. Each receipt must name its job, revision, successful status, exact
API digest and the fingerprint of the inspected three-image identity.
Associate those receipts only after verifying the private deployment.
Never synthesize successful jobs from the serving image.

Admission and rollback must read the submitted checklist and separately
protected observations for the exact inspected identity. The cloud adapter
runs the same launch decision as Compose. A positive flag, an unreviewed
conditional requirement, or local fixtures cannot substitute for protected
receipts and the later owner decision. Verify both private reauthentication
and export/erasure before exposing the service. Invalidate the release if
the revision, evidence, runtime settings or active notices change.

The live API job validates the actual variant and retirement inventories
against the generated pair, revision, full source fingerprint and local
completion time. The trusted push retains a separate contract receipt for
three days. It contains only fingerprints, totals, time, run and attempt.
Require a unique unexpired image archive and contract receipt from that same
successful first run. The controller must re-fetch and verify both digests
and match the receipt to the release source and input before storing
protected evidence. The raw report stays on its disposable runner.

## Release roles for review

Use `python3 deployment/authority.py --prepare "$PREPARE_ARN" --admission "$ADMISSION_ARN"`
to render the proposed OIDC trust and permission documents locally. The
template uses two separate functions named tea-prepare and tea-admission,
each pinned to an immutable numbered version in the same AWS account and
region. Each fresh GitHub role gets only its matching invoke policy.
Keep the controller execution roles separate and verify all effective grants,
boundaries, resource policies and denied actions in the authorized account.

Before installation compare the actual claim names and values with the
[GitHub reusable workflow identity](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-with-reusable-workflows)
and [AWS condition keys](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_iam-condition-keys.html).
The rendered subject assumes the standard repository and environment format.
If subject customization, immutable IDs or claim availability differ, stop
and review the exact trusted values. Never widen the conditions to a wildcard.
The workflow guard and protected controller still need to verify the caller
path, event, first attempt, triggering actor and independent run record.
Recheck the [qualified Lambda permission](https://docs.aws.amazon.com/lambda/latest/dg/lambda-api-permissions-ref.html)
when rotating versions. Preserve the previous role documents for rollback.
This renderer neither installs a function nor configures a provider.
