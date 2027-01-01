# Design

## Context

[Production settings](../../../backend/config/production.py) already configure Django SMTP with STARTTLS and a ten-second timeout. They read the password directly from a file. [Managed inputs](../../../backend/config/managed.py) and the [Lightsail request builder](../../../deployment/cloud.py) accept an exact API credential set that excludes SMTP. The builder also omits the password switches. Configuring SES alone would leave signup unavailable.

## Goals / Non-Goals

**Goals.** Deliver account mail through the existing Django backend, bound to the reviewed production revision and credential version. Allow releases with mail off. Keep the two existing environments, local and production.

**Non-goals.** No new account screens, API shapes, mail queue, marketing messages, inbound mail service, DNS migration, changes to social authentication or independent publication route. No changes to account locks, transactions, proofs or retries. The accounts feature owns those decisions. SMTP failures must preserve generic responses and cannot grant a session.

## Parallel work and handoffs

Use one Apply coordinator for this single change. Give each writing subagent a separate branch and worktree from the same verified base. Run all ready assignments up to available capacity. Keep the coordinator productive during provider waits. Report task IDs, base, commit, tests, assumptions and unresolved dependencies. Only the coordinator integrates commits, edits shared fixtures and checks off verified tasks.

| Owner | Exclusive writes | Start without waiting for |
| --- | --- | --- |
| A · Django | backend/config, accounts tests and README, testing/deployment/test_config.py | AWS access or deployment builder |
| B · Lightsail | deployment/cloud.py, deployment/provider, cloud, provider and private job tests, PROVIDER-BINDINGS.md | A's implementation or live credentials |
| C · Release | deployment/release.py, deployment/controller.py, test_release.py, test_controller.py and release checklist documentation | A, B or real inboxes |
| Coordinator · Operations | SES runbook and setup checks, HOSTING.md, shared artifacts, integration and all authorized live writes | All three workers |

Start from the state table below. Each worker uses local synthetic examples for omitted, login-only, enabled and invalid profiles. A owns the shared input policy. B supplies the reviewed profile and computes the matching configuration and version bindings. C consumes the trusted mode and bindings with synthetic candidate receipts. Validate each side against the same examples before combining. Resolve contract changes once through the coordinator. Keep service names, test databases, ports and output paths isolated. Serialize only conflicting writes and tests that cannot be isolated.

Refill slots immediately with independent DNS and billing checks, policy review, privacy review, redaction tests or review of another worker's diff. Delegate read-only reviews using sanitized inputs. A blocked worker reports the exact dependency and takes the next eligible assignment. The coordinator keeps credentials and authenticated provider writes out of worker assignments.

## Decisions

### Select the outbound plan explicitly

Use classic [regional SMTP credentials](https://docs.aws.amazon.com/ses/latest/dg/smtp-credentials.html) and the shared SES pool. This keeps Django's transport and avoids another provider, SDK integration, dedicated IP or inbound endpoint. In the approved account in eu-central-1 check existing workloads, plan and add-ons before making changes. Never change a shared plan or suppression policy without reviewing its other users.

Check [AWS pricing](https://aws.amazon.com/ses/pricing/) again at setup. New regions can start on Essentials. Select à la carte and capture the effective plan and date, waiting for any pending cancellation. Estimate costs from recipients including tests, without relying on credits. Budget separately for monitoring, storage and transfer. Include the incremental cost in the hosting review.

### Separate application mail from human mail

Verify only `notify.teawheel.com` with [Easy DKIM](https://docs.aws.amazon.com/ses/latest/dg/creating-identities.html). Save current records and add only the SES-provided CNAMEs at Český hosting. Check the inherited DMARC policy and, if missing, review a record scoped to the sending subdomain before publishing it. Use default SES MAIL FROM and aligned DKIM for DMARC. Avoid root SPF, MX and website edits. Confirm external resolution, signing and both human routes per [DOMAIN.md](../../../deployment/DOMAIN.md).

Use a dedicated SMTP principal limited to `ses:SendRawEmail` on that region's verified identity with `ses:FromAddress` restricted to `accounts@notify.teawheel.com`. Test denial for another sender. Do not grant management, console or other AWS access. The sender is outbound only. Route bounce and complaint notifications to a restricted, monitored SNS destination and verify receipt before disabling redundant email feedback forwarding for this identity. Restrict access and retention for recipient data.

### Share one managed configuration contract

The reviewed provider profile selects one of three states. Omission retains today's disabled behavior. Produce these values for the API only.

| State | TEA_PASSWORD_AUTH | TEA_PASSWORD_AUTH_MAIL | SMTP inputs |
| --- | --- | --- | --- |
| Disabled | 0 | 0 | Absent |
| Login only | 1 | 0 | Absent |
| Account mail | 1 | 1 | Required |

Pin `TEA_SMTP_HOST=email-smtp.eu-central-1.amazonaws.com`, `TEA_SMTP_PORT=587` and `TEA_SMTP_FROM=accounts@notify.teawheel.com` for managed delivery. Supply the regional SMTP username as `TEA_SMTP_USER` from the protected profile. Bind the password to a versioned SSM SecureString under the reviewed Tea Wheel prefix. Include state and sender in the configuration digest and the credential reference in the existing version review.

Extend the shared input policy used by `deployment/provider/tea_host/site.py`, `deployment/cloud.py` and `backend/config/managed.py`. Validate references before reading secrets, then validate resolved inputs and the final candidate. Permit exactly one additional API secret, `SMTP_PASSWORD`, only for account mail. Pass it as `TEA_INPUT_SMTP_PASSWORD` through the existing reviewed Lightsail channel. Use the validated mapping in production settings. Retain the separate file path at `/run/secrets/SMTP_PASSWORD` for file mode. Reject mixed channels, incomplete state, unexpected inputs and attempts to bypass verification. Keep the optional flag credential independent.

Verify this contract with synthetic profiles before coupling it to the provider. Keep credential resolution and transport outside account transactions. Preserve the controller's existing deployment lock and candidate checks. Check API-only delivery and log redaction with harmless markers, including service descriptions, history, controller, independent inspection, CloudTrail and failure paths per [HOSTING.md](../../../deployment/HOSTING.md). Any unauthorized visibility blocks real secrets.

### Require private proof before public use

Allow private startup and readiness before inbox evidence exists. After the controller stores the private candidate, collect mail observations through the existing submitted and independently verified checklists. Derive applicability from the inspected configuration, never a self-declared exemption. Require agreement at the publication decision and the final controller recheck before admission. Bind the private result to the candidate, configuration, credential version, region and approved sender. Require fresh proof of effective pricing, domain status, SES production access, alerts and both inbox journeys. Omit recipient details, bodies, full links and credentials. Reject expired, missing or mismatched proof. Mail-off releases remain possible. Keep owner dispatch and admission authority unchanged.

### Minimize owner actions

Start an agent-run read-only inventory immediately during Apply. Use existing authorized sessions and approved tools to inspect AWS, DNS, access, cost and available test destinations. Prepare exact deltas, policy, verification commands, production-access request and rollback even if one provider is inaccessible. Preserve the [hosting budget](../../../deployment/HOSTING.md) of $25 monthly overall and the $20 AWS warning. Neither amounts to spending authority.

Reuse established permissions. Bundle unresolved approvals into one concise request where possible, naming the intended changes, incremental cost, access and test recipients. Only interrupt for required sign-in or MFA, missing authority, a legal decision, an owner-only action or a material conflict. Never request secret values in chat. The coordinator performs authorized setup, checks propagation, submits the approved SES request, monitors it and verifies delivery. A valid owner dispatch retains its [conditional publication authority](../../specs/one-click-production-release/spec.md) without another prompt.

Use a protected checkpoint outside Git for each operation. Record purpose, observed state, intended difference, authorization scope, status, timestamps and redacted evidence references. Reconcile before and after each write. Poll pending work with bounded backoff during the session. At timeout preserve the next check and continue other tasks. On resume reread provider state, reuse exact matches and isolate conflicts. Reconcile ambiguous results before retrying any side effect. Never store secrets, full links or message bodies in progress notes.

## Risks / Trade-offs

- **Abuse and unexpected charges.** Retain gateway and account throttling. Verify regional quotas and suppression for hard bounces and complaints. Use aggregate send counts and cost alerts with operator-approved thresholds and a tested destination. Alerts can lag and do not cap charges. Revoke compromised credentials immediately.
- **Delivery failures.** Test STARTTLS from the actual service and use the SES mailbox simulator for bounce and complaint paths. SMTP acceptance cannot demonstrate inbox placement. Check real headers, links and session outcomes privately. Never fall back to console delivery in production.
- **Personal data.** Include SES, feedback notifications, suppression and their deletion windows in the launch privacy review. Keep raw feedback out of general logs and release receipts.

## Migration Plan

1. Start A, B, C and operational preparation together. Merge verified results as they arrive. Keep delivery disabled by default.
2. As soon as scope and cost are authorized, start sender verification and DNS propagation. Prepare feedback handling and access review concurrently. Request [production access](https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html) for transactional use when eligible. Do not spend the candidate's verification window waiting for AWS or DNS.
3. Join the tested code, effective pricing, verified sender, permissions, alerts and provider approval before the final closed candidate. Verify both HTTPS journeys at `www.teawheel.com` and recheck human mail. Supply redacted evidence to the established release process.
4. To roll back, keep login on, disable mail, omit all SMTP inputs and redeploy through the existing controls. Verify login, unavailable signup/reset and no sends. Rotate by reviewing a new pinned version and repeating private proof before retiring the old credential. Never restore revoked secrets from deployment history.
