# Design

## Context

[Production settings](../../../backend/config/production.py) already configure Django SMTP with STARTTLS and a ten-second timeout. They read the password directly from a file. [Managed inputs](../../../backend/config/managed.py) and the [Lightsail request builder](../../../deployment/cloud.py) accept an exact API credential set that excludes SMTP. The builder also omits the password switches. Configuring SES alone would leave signup unavailable.

## Goals / Non-Goals

**Goals.** Deliver account mail through the existing Django backend, bound to the reviewed production revision and credential version. Allow releases with mail off. Keep the two existing environments, local and production.

**Non-goals.** No new account screens, API shapes, mail queue, marketing messages, inbound mail service, DNS migration, changes to social authentication or independent publication route. No changes to account locks, transactions, proofs or retries. The accounts feature owns those decisions. SMTP failures must preserve generic responses and cannot grant a session.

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

Use the existing release evidence checks for a mail-enabled revision. Bind the private result to the candidate, configuration, credential version, region and approved sender. Require fresh proof of effective pricing, domain status, SES production access, alerts and both inbox journeys. Omit recipient details, bodies, full links and credentials. Reject expired, missing or mismatched proof. Mail-off releases remain possible. Keep owner dispatch and admission authority unchanged.

## Risks / Trade-offs

- **Abuse and unexpected charges.** Retain gateway and account throttling. Verify regional quotas and suppression for hard bounces and complaints. Use aggregate send counts and cost alerts with operator-approved thresholds and a tested destination. Alerts can lag and do not cap charges. Revoke compromised credentials immediately.
- **Delivery failures.** Test STARTTLS from the actual service and use the SES mailbox simulator for bounce and complaint paths. SMTP acceptance cannot demonstrate inbox placement. Check real headers, links and session outcomes privately. Never fall back to console delivery in production.
- **Personal data.** Include SES, feedback notifications, suppression and their deletion windows in the launch privacy review. Keep raw feedback out of general logs and release receipts.

## Migration Plan

1. Ship the optional configuration disabled. Rehearse all three states and rotation offline.
2. With authorization, verify billing and DNS, establish alerts, review access and test restricted recipients in the sandbox. Request [production access](https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html) for transactional use. Keep public mail off while approval is pending.
3. Test the approved configuration on the closed production candidate. Check both HTTPS journeys at `www.teawheel.com` and recheck human mail. Supply redacted evidence to the established release process.
4. To roll back, keep login on, disable mail, omit all SMTP inputs and redeploy through the existing controls. Verify login, unavailable signup/reset and no sends. Rotate by reviewing a new pinned version and repeating private proof before retiring the old credential. Never restore revoked secrets from deployment history.
