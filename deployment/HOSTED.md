# Update the existing Tea Wheel service

**Status** — Keep `TEA_RELEASE_ENABLED` off until the tests below pass.
A merge alone cannot enable a release.

## Release procedure after activation

1. Open **Actions → Deploy production → Run workflow**.
2. Select **main**.
3. Keep **release** as the operation.
4. Leave **revision** and **candidate** empty.
5. Select **Run workflow**.

This action authorizes a maintenance window and publication of that exact commit.
GitHub waits for CI. The run stops if main changes.
The owner does not have to approve the release again.

| Job | Action |
| --- | --- |
| register-release | Check CI and the previous release. Register the three images while the site serves traffic. |
| close-release | Check that the independent tests can start. Lock the release. Close public access. |
| replace-release | Check that all writers and jobs stopped. Replace only the images and deployment ID on the existing service. |
| publish-release | Check the active version and private results. Test public access for a limited time. Check origin denial. Record the release. |

Read the last job log. Require `Verified publish`, the exact commit and the active Lightsail version.
GitHub reports the full run time. The log reports the maintenance window.
Use independent HTTPS samples to measure downtime. The maintenance window includes checks and job queues.

Keep schema, seed, dependency, credential and configuration changes separate.
Use the [maintenance procedure](DELIVERY.md#manual-preparation-admission-and-rollback) only after you check its separate permissions.
Use the [first installation procedure](DRILL.md#first-installation) for an empty database.

## Access before activation

GitHub runners must read the live service settings. These settings contain secrets.
The previous permission to invoke a numbered Lambda does not cover this access.
Get approval for the new access before you change IAM.
Do not attach these permissions to the old workflow.

- Restrict OIDC to the repository ID, owner ID, actor ID, protected main branch and exact environment.
  Require the AWS STS audience and the **Deploy production** caller.
  Require `Antarus66/TeaTaster/.github/workflows/hosted-release.yml@refs/heads/main` as the reusable workflow.
- Use `tea-prepare` for image registration and replacement on `teawheel` in Frankfurt.
  Permit conditional creation of the plan, drain request and private result.
  Deny changes to the traffic gate, release state and coordination records.
- Use `tea-admission` for the CloudFront gate, release state, release slot and publication records.
  Deny image registration and service changes.
- Both roles need read access to the service, image list, gate, release records and coordination slots.
  Permit the pinned GitHub reader parameter and the required CloudWatch reads.
  Permit reads of the backup and drill receipts. Deny reads of database archives.
  Deny writes to all independent evidence, backup and drill records.
- Restrict S3 access to the reviewed buckets and prefixes. Require versioning, encryption and public access blocks.
  Permit the bucket checks and the prefix lists for receipt discovery.
  Permit conditional writes only. Deny deletion.
- Check each required permission. Test denial for another branch, workflow, actor, role and service.
  Stop if AWS cannot enforce the required limits.

## Settings

Set `TEA_ROLE_ARN` in each protected environment. Restrict each environment to main.
Set `TEA_REGION` to `eu-central-1`. Set `TEA_AWS_ACCOUNT` to the approved account ID.
Use the same reviewed profile in both environments. Never put secrets in variables.

Set `TEA_RELEASE_CODE_SHA256` to the first field of this command on the reviewed main commit.
Repeat the review when a listed file changes.

```sh
git ls-tree -r HEAD -- .github/workflows deployment backend/config backend/__init__.py | sha256sum
```

Set `TEA_HOSTED_PROFILE` to a JSON object with these fields.

| Fields | Source |
| --- | --- |
| account, bucket, backups, edge | AWS account ID, release bucket, separate recovery bucket and CloudFront store ARN |
| configuration, credential_access_review, documents | SHA-256 values for the live service settings, access review and release documents |
| policy, credential_version | Reviewed release labels |
| reader_version, sole_owner | SecureString version for `/teawheel/release/github-reader` and confirmation of the sole writer |
| alarm, topic | Recovery alarm name and SNS topic ARN |
| locations | At least two distinct independent sites |
| prices, allowances | All cost lines in cents and all meter readings from [costs.py](costs.py) |
| charges_approved, expires | Actual approval for the costs and a UTC expiry with time zone |

## Independent checks

Require a recent backup, a successful restore and a successful monitor sample after both receipts.
Test the monitor schedule and the independent removal journal before activation.
The release workflow cannot write its own test results.

Use the versioned release bucket under `releases/teawheel/`. Each record uses the suffix `.json`.
The deployment ID is the digest of `updates/<run>/plan`.

1. Check the plan. Write readiness to `observers/<deployment>` within 120 seconds.
   Include the deployment ID, revision, `ready` and expiry.
2. Read `updates/<run>/drain`. Check the gate at each location.
   Check the source database for writers and jobs.
   Write `observers/<deployment>/drained` within 55 seconds.
   Use the request digest and S3 version from [check_drain](provider/relay.py).
3. Read the identity in `updates/<run>/private`. Check the active candidate independently.
   Use its identity digest for the four [evidence records](hosted.py).
   Write `bursts`, `observations`, `submitted` and `verified` under separate protected prefixes.
   Give independent writers separate permissions. The private check waits at most 45 seconds for missing records.

Check these steps without human input in an isolated rehearsal.
Do not activate the workflow if an observer lacks access to the private candidate.
Never copy the tester cookie or service settings to logs or artifacts.

## Failure and reversal

Before closure, check the last failed step. Check the previous release still serves traffic.
After closure, stop automatic retries. Check the gate, service version, lock and release history.
A lost AWS response can leave the result unknown. Check the actual state before any write.

Keep public access closed during recovery. Use the last independently approved release for reversal.
A manual baseline alone cannot authorize rollback. Check database compatibility and preserve all later writes.
Repeat the private and public tests before permanent access. Release only the lock that matches this run.
