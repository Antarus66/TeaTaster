# Single-service image updates

## Context

The public site runs on one Lightsail Small service with a CloudFront gate and Neon database. Production version 8 has a verified manual record. An ordinary image change does not require provisioning database roles.

## Goals / Non-Goals

One owner dispatch from protected main reuses CI images for a compatible release. No second user action, parallel service, persistent worker network or per-operation Lambda setup. First installation, schema changes, credential changes and destructive recovery stay outside this path. No new UI or API surface.

## Decisions

1. Preserve owner, workflow, branch, revision, switch, run attempt and CI checks. A protected GitHub-hosted job verifies the exact artifacts and pushes the three images to the existing registry before downtime. Never execute the candidate with production credentials.
2. Use separate prepare and admission roles and fresh runners. Keep role trust bound to the reviewed reusable workflow. Preparation can register and replace images. Admission owns gate transitions. Preserve versioned S3 coordination and a durable candidate identity. Check the actual running configuration, registered image digests, approved revision, exclusive access and budget before mutation.
3. Accept the verified manual baseline only as a predecessor. Require compatible migration, seed and dependency state. Reuse the live container settings in memory and change only images and deployment identity. Never export the deployment description, credential values or tester token. Database provisioning and migration remain explicit maintenance operations.
4. Close with the observed ETag and confirm denial before replacement. Verify the exact deployed version privately before bounded opening. If the replacement fails, use the same release lock to restore the previous images and repeat the access checks. Require independent public smoke and origin denial before permanent access. Keep uncertain operations locked. Reconcile failure against the previous recorded service without restoring over newer writes.
5. The previous worker design remains in Git history. Do not remove any live function, permission or database record as part of this source change. Keep recovery jobs and monitoring separate. Leave schedules off. Backup and monitor age cannot block a compatible release or image rollback. Use automatic site tests for compatible updates. Reserve the full launch checklist for maintenance.

## Risks / Trade-offs

The trusted GitHub runners can access sensitive service settings. Limit credentials to the protected workflow, pin all actions and tooling, prevent untrusted checkout and do not run release images on the runner. Confirm effective IAM, credentials access and failure handling before activation. A single service can incur downtime during replacement. Use the existing fixed-size service only. Run the isolated reversal and IAM tests before merging. Check the real OIDC session and production results on the first protected dispatch.
