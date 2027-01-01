# Tasks

## 1. Establish the base and start parallel work

The coordinator owns this checklist and the integration worktree. Only the registration submission depends on the calendar. No other change blocks offline preparation.

- [x] 1.1 Record the current main SHA, PR #62 revision, clean status and worktrees. Start a fresh integration branch from the latest verified base with this revised plan. Review the local verifier work at `ce62aebd` against `e74a8a16` and integrate only the two reviewed `deployment/apex/` verifier files if missing. Preserve unrelated work and stop stale provider assignments. Run OpenSpec inventory, status, Apply instructions and strict baseline validation.
- [x] 1.2 Confirm current SES and release owners, freeze the inventory interface in design.md and allocate independent worktrees, disposable outputs and ports. Assign one coordinator for provider writes. Start 2.1–2.5 in available slots. Refill slots on completion or blockers while the coordinator performs 2.6. Record owner, revision, dependencies, checks and result SHA for each packet.

## 2. Prepare independent packets

Every packet requires 1.2 and reads the proposal, its relevant design sections and the delta. Each worker writes only its listed paths and colocated tests or instructions. Use synthetic fixtures, no provider writes. Keep work small and reuse existing tools. Return evidence to the coordinator for serial integration.

- [x] 2.1 **DNS** owns `deployment/domain-migration/dns/`. From DOMAIN.md and the inventory contract prepare a read-only comparison and reversible record plan. Test missing mail and ACM records, duplicate SPF, TXT splitting, stale zone IDs, wildcards, child delegations, DS drift and an unchanged rerun.
- [ ] 2.2 **Mail** owns `deployment/domain-migration/mail/`. From domain-plan.json, the SES sender contract and redacted usage, qualify the lowest-cost two-inbox plan, prepare client setup, copy and reconciliation steps and the record delta. Check empty, populated and interrupted imports, duplicate and late delivery, signing overlap and rollback.
- [x] 2.3 **Edge** owns `deployment/apex/cloudfront/`. From EDGE.md and the redirect scenarios build an isolated viewer function and distribution configuration with a denied fallback origin. Test 302 and 301, both methods and schemes, encoded callbacks, writes, foreign hosts, sensitive queries, no logging and no origin fallback. Return certificate and alias inputs.
- [x] 2.4 **Verification** owns `deployment/apex/verify.py`, `deployment/apex/test_verify.py` and their fixtures. Review the recovered utility independently against the delta. Test multiple addresses, actual HEAD, TLS failures, missing families, unsafe redirects, destination failures and both cache policies. Run normal and optimized Python tests. Supply candidate and public probe commands.
- [x] 2.5 **Registration** owns `deployment/domain-migration/registration/`. From the registry record and AWS rules prepare a dated eligibility check and private resume procedure. Simulate 26 versus 27 February in Prague, contact locks, a pending or failed request, wrong nameservers and a duplicate submission. Do not fetch a transfer code yet.
- [ ] 2.6 **Coordinator** inventories available accounts, zone IDs, parent and child TTLs, DS, DNSKEY, complete records, current mail volumes, application mail status, CAA, ACM and CloudFront state privately. Confirm owner access and recovery. Identify inaccessible facts, existing billing and services that would end automatically with transfer.

## 3. Integrate and authorize one maintenance window

Integrate each passing packet as soon as ready. Mail and edge staging may proceed independently after their own checks and authority. The coordinator serializes all provider and shared documentation writes. Registration preparation never blocks a service cutover.

- [x] 3.1 Review each diff and rerun its checks before merging locally. Validate the combined inventory on synthetic data. Reject collisions and rehearse independent mail, delegation and web restores plus interrupted-operation recovery. Record the last good revision.
- [x] 3.2 Use 2.6 and available packet results to prepare one concise decision with the recommended vendor, concrete costs and limits, exact record and service changes, test destinations, maintenance impact, rollback, retirement and later transfer scope. Obtain only missing authority. Keep independent work running during access or provider waits and recheck drift before writes.
- [x] 3.3 After DNS and mail preparation and applicable authorization, provision the two inboxes, confirm secure access and monitoring, verify ownership and stage signing on current DNS. Back up and copy existing mail or record verified empty folders. Test authenticated sending and destination access. Keep old delivery working.
- [ ] 3.4 After DNS, edge and verifier preparation and applicable authorization, reconcile the public Route 53 zone without delegating. Validate or issue the apex certificate in us-east-1, retain all validation records on both sides and run AWS TestFunction. Stage the dedicated distribution with 302 and expiry alerts. Prove trusted apex SNI, ACM eligibility, safe responses and working www before exposure.

See [cutover evidence](../../../deployment/DOMAIN.md#cutover-evidence-on-1-january-2027) for partial results. The parent now delegates to Route 53. Check resolver convergence, mailbox flags, post-delegation delivery and native IPv6 before completing the affected tasks. Keep both zones and the old mailboxes available.

## 4. Switch services in order

One operator runs 4.1–4.4 after 3.3 and 3.4. Use one maintenance window where practical. Resume after propagation if needed. No user traffic threshold or multi-day soak is required. Checkpoint each result before advancing.

- [ ] 4.1 Refresh the private rollback snapshot and confirm the SES writer handoff. Switch human MX on the old authority, verify each external round trip and both sending clients, SPF, DKIM, DMARC, monitoring and no private leaks. Reconcile late deliveries. Remove the dependency on old signing before delegation. Recover mail in place on failure.
- [ ] 4.2 Refresh the target from the post-mail inventory. Compare all authoritative servers including current or pending SES records and ACM validation. Verify parent DS state and old-zone fallback. Change delegation only to the assigned Route 53 nameservers. Verify parent, authoritative and independent recursive answers, www, callbacks and mail. Keep both zones consistent during propagation and recover or revert on failure.
- [ ] 4.3 After stable Route 53 resolution switch only apex A and AAAA to the staged distribution. Probe HTTP and HTTPS GET and HEAD on every observed address using root, a current public asset and synthetic sensitive cases. Verify one 302 to www 200, no-store, no-referrer, negative cases, TLS and renewal, unchanged www and both mailboxes. Roll back only affected web settings on failure.
- [ ] 4.4 After previous web TTL expiry and passing checks, promote within approval to 301 with max-age=300. Repeat 4.3 with permanent expectations, recheck mail and any configured SES sender, and restore normal TTLs when safe. Verify expiry alerts and assign actual replacement monitoring. Record observed and pending evidence separately.

## 5. Resume after 26 February and complete transfer

After 2.5 and 4.4 the coordinator releases idle workers and retains the verified integration revision. Keep registration current while waiting. The dated checkpoint does not itself authorize a transfer.

- [ ] 5.1 Save the next eligibility check for 27 February 2027 or later in Europe/Prague, including private state location, service dependencies and resume instructions. Arrange an authorized recheck if available. On resume refresh main, required checks, transfer status, locks, recovery, contact access, pricing, approval and service health.
- [ ] 5.2 Only when eligible and authorized, unlock, obtain the authorization code securely and submit one Route 53 Domains transfer preserving the exact serving nameservers. Track confirmations and deadlines. Resolve pending state before retrying and restore the lock and renewal protection after failure.
- [ ] 5.3 Verify AWS registration, expiry extension, renewal billing, lock, privacy, access recovery, NS and DS. Repeat integrated web, signing and delivery checks. Confirm final data reconciliation, backup recovery and no remaining dependencies before any authorized retirement. Verify the resulting service list and billing.

## 6. Verify and hand off

The coordinator owns `deployment/DOMAIN.md`, the shared checklist and integration. Update the runbook as phases finish. Complete the change only after 5.3.

- [ ] 6.1 Reconcile the domain runbook with actual operations and the SES owner. Record current authority, mailbox recovery, redacted results, costs and certificate monitoring. Run `python3 -B deployment/domain_preview.py`, packet and combined tests, `git diff --check`, `openspec validate redirect-teawheel-apex-to-www --strict` and `openspec validate --all --strict`. Fix regressions and confirm every implementation scenario has evidence.

After all checkboxes pass, the coordinator syncs the delta into the main specs, archives the verified change and validates the final tree. Keep PR #62 unmerged until implementation, sync and archive are present and required GitHub checks and approvals pass. After an authorized merge immediately run `git pull --ff-only origin main` in the original main checkout and verify merge ancestry. Report the PR, checks, costs, gaps and local main status.
