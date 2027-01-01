# Design

## Context

The original registration was observed on 28 December 2026 at 14:12:04 UTC. The separate January change establishes Route 53 DNS, the CloudFront redirect and Migadu. A registrar transfer can proceed later without another DNS cutover.

## Goals / Non-Goals

Consolidate registration and renewal at AWS. Preserve ownership, DNSSEC state, hosted zone, certificates, canonical www, application authentication, Migadu and SES. Do not deploy application code, replace the zone or change the nameservers.

## Decisions

### Transfer registration last

The [60-day threshold](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/domain-transfer-to-route-53.html) falls on 26 February 2027 at 14:12:04 UTC based on the observed registration. Respect the owner's later boundary. The first permitted date is **27 February 2027 in Europe/Prague**. Before then keep the domain locked, current and renewable. Record a private dated checkpoint and arrange an authorized automatic eligibility recheck during Apply if available. A reminder can initiate checks only. Record an explicit resume action if scheduling is unavailable. Do not wait in a running worker for weeks.

Recheck [transfer requirements](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/com.html), current registration, expiry, registrant access, contact-change locks, pending operations, price and approvals. Verify stable Route 53 delegation and successful web and mail evidence. Unlock only when ready. Retrieve the authorization code privately and submit a single transfer using the exact serving nameservers. Track confirmation emails and operation status, including provider deadlines. On a pending transfer, reconcile status before any retry. On rejection or expiry relock at the current registrar when possible, retain renewal and preserve working DNS and mail. Completed transfers have no immediate rollback. Verify AWS control, registry status, expiry extension, transfer lock, privacy, auto-renewal, recovery, NS and DS and repeat service checks.

Use the [offline eligibility check](../../../deployment/domain-migration/registration/README.md) with a fresh private snapshot. January's estimate was USD 16 for transfer including an extension and USD 16 per year for renewal. Check both live prices and taxes before any payment. Keep the existing renewal protection until the transfer is confirmed.

## Risks / Trade-offs

Provider review can extend beyond 27 February. Retain the old accounts until receipt, forwarding, recovery, retention and billing dependencies are cleared. Repeat website, certificate, sender and inbox checks after transfer. Record unresolved obligations privately. Never cancel the domain or remove active DNS records during cleanup.
