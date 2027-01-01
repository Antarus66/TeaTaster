# Design

## Context

On 1 January 2027 the apex served a parked HTTP page and an expired certificate for another name on both address families. Direct www returned 200. All three authoritative servers agreed on the apex A/AAAA and www CNAME with 3,600-second TTLs. The [registry record](https://rdap.verisign.com/com/v1/domain/teawheel.com) showed registration on 28 December 2026 at 14:12:04 UTC, expiry on 28 December 2027 and unsigned delegation. These are historical observations. Rediscover current values before acting.

The [domain runbook](../../../deployment/DOMAIN.md) records the transition to Route 53 and the provider's limitation on DKIM rotation with external DNS. The parked-domain panel offered only a destination URL. The new sequence removes the dependency on the old signer before delegation. Do not revive the older DNS cutover proposal, send the former support draft or disable automatic key rotation as a shortcut.

## Goals / Non-Goals

Use Route 53 DNS, two independent human inboxes and managed HTTPS for the bare domain. Keep registration unchanged. Keep www canonical, including its CNAME, CloudFront distribution, admission policy, links, cookies and login callbacks. Preserve the existing application mail configuration and privacy controls. Exclude application publication, changing registrant ownership and unrelated DNS changes.

## Decisions

### Pre-launch operating strategy

There are no current users. Prefer a single maintenance window with a short interruption over parallel production stacks, percentage rollouts or waiting for real traffic. Stage mail access, DNS records and the edge ahead of time. Use stock CLIs, provider tools and the existing verifier before adding new scripts. Keep one off-repository checkpoint and one operator. Use synthetic delivery and web probes as release criteria. Move to the next step as soon as its checks pass. DNS caches and delayed mail may outlast the window. Keep the old zone and inboxes available through those delays without requiring the owner to monitor them.

### Select services and establish authority

Use a standard public hosted zone, a dedicated redirect distribution and a CloudFront Function. This isolates apex routing from the [www viewer and release controller](../../../deployment/EDGE.md). Reuse the correct hosted zone and an existing eligible apex certificate when verified. Avoid duplicate resources, dedicated IPs, redirect servers and unnecessary premium features.

| Item | Planning estimate in USD | Apply check |
| --- | --- | --- |
| [Route 53 DNS](https://aws.amazon.com/route53/pricing/) | 0.50/month for one standard zone plus billable queries | Reconcile existing billing and any plan coverage. CloudFront alias queries are free. |
| [CloudFront](https://aws.amazon.com/cloudfront/pricing/) and [ACM](https://aws.amazon.com/certificate-manager/pricing/) | Model request, function and transfer usage. Use a non-exportable public ACM certificate | Verify actual plan, included usage, overages and monitoring. Do not assume free capacity. |
| [Migadu Micro](https://www.migadu.com/pricing/) | 19/year for the account | Check shared 5 GB, 200 incoming and 20 outgoing per day against measured peaks, growth, tests and abuse. |

Indicative recurring base is USD 25/year for DNS and inboxes before registration, usage, taxes, temporary overlap and separate SES charges. Recheck account, currency, fees and incremental spend against [hosting limits](../../../deployment/HOSTING.md). Use actual quotes at execution. If Micro fails capacity, security, migration or supplier review, independently price the lowest suitable alternative and include a recommendation before committing. [SES lacks IMAP inboxes](https://docs.aws.amazon.com/ses/latest/dg/receiving-email-concepts.html) and [WorkMail is closing](https://docs.aws.amazon.com/workmail/latest/adminguide/workmail-end-of-support.html).

The coordinator does read-only discovery, offline tests and rollback rehearsals first. Bundle the exact remaining approvals for paid services and limits, mailbox data handling, provider contact, controlled test recipients, record changes, temporary and permanent routing, recovery and monitoring. Include expiry and stop conditions. Use previously granted authority within scope. Reconfirm only material changes or owner-only steps such as MFA, terms, payment or registrant consent. Provide the exact screen and action when necessary. Never request credentials, transfer codes or mailbox contents in chat. An approval for a proposal or a calendar date grants no production authority.

### Handoffs and recovery state

Use [packet IDs and exclusive paths](tasks.md). Each worker returns its base and result SHAs, tests, sanitized findings, deviations and blockers. The coordinator maintains one private checkpoint per phase with observed and intended state, source revision, UTC time, approvals, cost, resource and operation references, verification results, rollback target and next check. Keep secrets in provider or approved credential storage. Commit only sanitized summaries and synthetic data.

Contract between packets is a versioned inventory keyed by zone, fully qualified owner, record type and routing identifier. Include TTL, normalized record sets or alias target, purpose, writer and expected before/after state. Preserve multipart TXT semantics. Mail supplies verification, MX, SPF, signing and policy deltas. Edge supplies certificate validation and alias targets. DNS rejects conflicting ownership or unknown differences. Reserve one writer across providers and neighboring releases. Re-read before each write, compare expected state, submit once and verify actual answers. If interrupted, inspect pending operations and current state before retrying. Replan affected deltas on drift. Continue unaffected packets during external waits.

The [version 1 inventory](../../../deployment/domain-migration/dns/README.md) defines the shared snapshot and plan formats. Keep a separate full pair per authority and phase.

### Move human mail before delegation

1. Inventory access, recovery, usage, folders, aliases, filters, forwarding, clients, retention and monitoring privately. Verify both old inboxes, including Sent, Archive and custom folders. For a confirmed empty mailbox record zero counts and skip its copy. Otherwise save a recoverable encrypted backup. Keep access independent of the migrating domain for registrar and administrator recovery. Review data processing, location, privacy obligations and supplier inventory before copying correspondence.
2. Stage two separate mailboxes with secure access and catch-all off. Use provider discovery and actual records only. Publish approved ownership and distinct signing records on the current DNS. Keep both active signers verifiable during overlap, one valid root SPF policy authorizing required senders within lookup limits, and DMARC alignment. Preserve active SES records unchanged. Keep old DKIM rotation running while the old provider sends mail.
3. For populated inboxes, copy folders and history over TLS with restartable, deduplicated IMAP sync. Reconcile message identities, counts, dates, flags and attachments privately. Test destination access, direct delivery where supported and authenticated sending. Switch the root MX set as a unit on the current authority. Never mix old and new MX as a migration strategy. Monitor both destinations through cache expiry and sender retries. Reconcile late deliveries and sent mail again.
4. Verify independent inbound, reply and reply-back for each address, including SMTP and webmail, raw SPF, DKIM and DMARC results, sender alignment, monitoring and absence of private forwarding leaks. Retire old sending only after success, then remove obsolete authorizations in stages. Keep monitored fallback access and any backups. Recheck even initially empty mailboxes for late arrivals. If migration fails, restore the saved mail routing and valid signing configuration on the current authority, reconcile both stores and repeat delivery tests. A stale public key cannot restore a changed private signer.

### Prepare and move DNS

Follow [AWS migration guidance](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/migrate-dns-domain-in-use.html). Obtain the provider export or full panel inventory and compare with every authoritative server. Check parent delegation, DS, DNSKEY, CAA, wildcards, subdelegations, verification TXT, all ACM validation CNAMEs, www, service discovery and every mail record. A few public lookups cannot enumerate the zone. Confirm the AWS account, exact public zone ID and assigned nameservers. Retain Route 53 generated apex NS and SOA. Reconcile stale AWS records explicitly. Preserve unrelated records. Never restore an old zone snapshot wholesale.

Reconcile the AWS zone before the window. After the mail switch, refresh both zones and mirror every intended answer including the original apex web records. Preserve `notify.teawheel.com` and all active SES validation records. When SES work overlaps, take its exact record set from its owner, pause competing writes and replay any approved updates to both serving zones. Return the new authority and validation evidence to that owner. If SES is pending, record that state and route later changes through the then-current authority.

Check the parent for a DS again. If signed, stop delegation until a separately reviewed DNSSEC transition protects the chain. For unsigned delegation preserve that state. Lower eligible TTLs in advance when useful, wait out prior values and measure parent, NS and negative caching separately. Require parity on every target authority with documented exceptions for provider metadata. Recheck fallback viability before changing the registrar's NS set to the four assigned servers. Keep both DNS services answering consistently until old caches expire. Observe the parent, independent resolvers, both mailboxes, www, certificate validation and configured SES identity. Repair on both zones or revert delegation to verified former servers while still available. Keep both serving during rollback. Restore normal TTLs after convergence.

### Redirect and managed certificate

Prepare in parallel with mail. Check existing apex ACM status, SAN, expiry, ownership, validation records and attachments in us-east-1. If needed, obtain a DNS-validated certificate there and retain its validation records in both zones. Use [ACM renewal criteria](https://docs.aws.amazon.com/acm/latest/userguide/dns-renewal-validation.html). Require ISSUED, attached and eligible, accessible validation CNAMEs and a verified expiry alert before relying on it. Track actual replacement separately by serial, later expiry and trusted service over both families. Assign monitoring and escalate renewal failure or less than 21 days remaining.

Use a dedicated [viewer-request function](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/example_cloudfront_functions_redirect_based_on_country_section.html) returning a response on every path. Give its distribution a non-application origin that denies fallback access, IPv6 enabled, both HTTP and HTTPS accepted and no automatic intermediate HTTPS upgrade. No request goes to Lightsail. Avoid query logging. Reject foreign hosts, ambiguous or encoded authentication routes, callbacks and non-read methods with 4xx and no Location. Return only the literal root URL, suppress referrers and discard all paths and queries. Test actual DEVELOPMENT code with TestFunction and synthetic inputs before authorized publication.

Preflight deployed behavior against distribution addresses with apex SNI and normal TLS verification before DNS exposure. After delegation stabilizes, replace only apex web records with [Route 53 A and AAAA aliases](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-to-cloudfront-distribution.html). Never pin edge IPs. Check both protocols and address families, GET and HEAD, root, a current public asset, synthetic sensitive query, callback variants, POST and foreign authority. Check each observed address and direct www. Require 302 with no-store, no-referrer and a single hop to www 200. If www is closed, pause promotion and preserve admission. After the old web TTL and successful regression tests promote within approval to 301 with max-age=300. Repeat checks. On failure roll back the function or restore prior apex records on Route 53 only. Retain the candidate during cache expiry. Prior records may restore the original certificate fault.

### January handoff

The parent delegation changed on 1 January at 15:56 UTC. Recheck convergence after 3 January at 15:57 UTC (16:57 Prague). Require independent resolver agreement and actual IPv4 and IPv6 probes. Record serving nameservers, DNSSEC state, mail verification and recovery evidence privately for `transfer-teawheel-registration-to-aws`. Preserve the existing registration and old services. This change can close independently of registrar processing.

## Risks / Trade-offs

The low-cost mailbox tier has shared limits and old and new services overlap temporarily. Keep a tested recovery path and report actual costs. Treat delayed delivery, missing records, expiring certificates or partial propagation as unresolved. Keep old services until late mail, backups, billing and remaining dependencies are reconciled. Never cancel the domain or remove active validation records. Record first future certificate replacement as operational follow-up without claiming it occurred during setup.
