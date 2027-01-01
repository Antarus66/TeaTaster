# Proposal

## Why

Visitors opening teawheel.com reach a parked page or an expired certificate. The working application uses https://www.teawheel.com/. Český hosting's forwarding form cannot demonstrate the required request controls and its mail signing depends on its DNS service. Move the domain in stages so a web redirect cannot interrupt support or privacy correspondence.

## What Changes

- Migrate `support@teawheel.com` and `privacy@teawheel.com` as separate monitored mailboxes with history and authenticated replies. Establish them while the old DNS is authoritative. Prefer Migadu Micro if capacity, privacy and cost checks pass. Preserve the separate Amazon SES sending identity for application mail.
- Reconcile the existing Route 53 public zone against the full live inventory. Move delegation with equivalent answers first. Keep the existing www CloudFront CNAME, application policy and OAuth callbacks intact.
- Route apex A and AAAA aliases to an isolated CloudFront distribution with ACM managed HTTPS. Test a single temporary redirect to the literal www root, then promote after verification. Never forward credentials, callbacks or private queries.
- Transfer registration to Route 53 Domains **after 26 February 2027**, subject to current eligibility and stable services. Retain the serving nameservers. Retire Český hosting services only after verified migration and authorized cleanup.

With no current users, target one maintenance window and allow a brief interruption. Use direct switches and immediate synthetic checks. Keep the date restriction on registration independent of the web and mail work.

## Capabilities

### New Capabilities

- `apex-redirect` covers the secure entry point and the DNS, mailbox continuity and registrar migration required to operate it independently of Český hosting.

### Modified Capabilities

None. The first www launch and SES provisioning retain their original scope. This later migration supersedes the DNS and mailbox deferral for planning. It grants no live authority.

## Impact

The deployment owner coordinates hosted email, Route 53, CloudFront, ACM and registrar operations. No application deployment, API, UI, authentication or data model changes. The [design](design.md) defines the cost envelope, mail handoff, safe rollback points and transfer date.

**Parallel implementation.** No outstanding change blocks offline work. After baseline selection, dispatch separate DNS, mail, edge, verification and registration packets from [the task graph](tasks.md). Only the coordinator writes shared records, updates `deployment/DOMAIN.md`, tracks tasks and integrates results. Reuse the local verifier work without importing stale planning files.

- `configure-amazon-ses-transactional-email` owns the Frankfurt sender and its Easy DKIM values. Serialize record edits and recheck the active authority at every handoff. Its production approval is independent of this migration.
- `deploy-lightsail-neon` and `prepare-first-production-release` own www setup and application release. Serialize shared runbook edits and traffic changes. Coordinate callback and supplier checks with `complete-production-authentication` and `verify-public-launch-readiness`. No release switch is required.
- The coordinator prepares one priced, bounded approval request covering still-missing permissions and handles routine choices, retries, verification and recovery. Carry valid approval across checkpoints. Keep PR #62 open through the deferred transfer, implementation verification, spec sync and archive.
