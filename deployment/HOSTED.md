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
| close-release | Recheck the backup and active version. Lock the release. Close public access. |
| replace-release | Check that the closed gate denies traffic. Replace only the images and deployment ID on the existing service. |
| publish-release | Check the active version and private results. Test public access for a limited time. Check origin denial. Record the release. |

Read the publish job log. Require `Verified publish`, the exact commit and the active Lightsail version.
GitHub reports the full run time. The log reports the maintenance window.
Use independent HTTPS samples to measure downtime. The maintenance window includes checks and job queues.

Keep schema, seed, dependency, credential and configuration changes separate.
Use the [maintenance procedure](DELIVERY.md#manual-preparation-admission-and-rollback) only after you check its separate permissions.
Use the [first installation procedure](DRILL.md#first-installation) for an empty database.

## Access before activation

GitHub runners must read the live service settings. These settings contain secrets.
Limit each role to the approved service operations.
Do not attach these permissions to the old workflow.

- Restrict OIDC to the repository ID, owner ID, actor ID, protected main branch and exact environment.
  Require the AWS STS audience and the **Deploy production** caller.
  Require `Antarus66/TeaTaster/.github/workflows/hosted-release.yml@refs/heads/main` as the reusable workflow.
- Use `tea-prepare` for image registration and replacement on `teawheel` in Frankfurt.
  Permit conditional creation of the plan and private result.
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
| configuration | SHA-256 value for the reviewed service settings |
| reader_version, sole_owner | SecureString version for `/teawheel/release/github-reader` and confirmation of the sole writer |
| alarm, topic | Recovery alarm name and SNS topic ARN |

## Automatic checks

The workflow checks the latest backup and restore receipts for this database.
The recovery monitor must report success after both writes.
The current service must match the previous release, including its configuration and registered images.
The workflow reuses the same Small service and one node.
It cannot change the subscription, service size or database schema.

CloudFront must deny public access before replacement.
The workflow checks the new Lightsail version, images and deployment ID.
It tests the homepage, anonymous session, CSRF cookie and authentication flags with a temporary private cookie.
It checks direct origin denial and repeats the public tests before permanent access.

Keep full launch certification, account-provider exercises and load tests separate.
Keep credential, schema and seed changes in the maintenance procedure.

## Failure and reversal

Before closure, check the last failed step. Check that the previous release still serves traffic.
If replacement or publication fails, GitHub runs two recovery jobs under the same lock.

1. `restore-release` checks the closed gate and active version.
   It restores the exact previous images only if the failed candidate is active.
2. `reopen-release` checks the previous release, repeats the access tests and records the restored version.

A successful reversal reports `Verified rollback`. The original run still reports a failed release.
Reversal preserves the database and later writes. An unknown version or conflicting lock stops automatic recovery.
After interruption, inspect the service, gate and release state before another run.
Never clear an unknown lock or repeat an uncertain write.
