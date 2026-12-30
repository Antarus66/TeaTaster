# Tasks

See the [local verification and cross-plan handoff](verification.md).
Checks below for fixtures describe local implementation only. The protected
environment, live operator decisions and combined launch evidence remain open.

| When | Work | Limit |
| --- | --- | --- |
| While application changes continue | Run 1.1. With the local controls from group 5, verify access and costs in 6.1–6.2. Prepare accounts and recovery in 6.3–6.5 alongside mail and certificate work in 6.6–6.7. Verify the protected integration in 6.8. | Leave the node unprovisioned and delegation unchanged. |
| Near the private test window | Complete 6.9–6.10 with authorization. Recheck the integrated revision in 2.7 and 7.1. | Keep the edge closed. No application deployment or production migration. |
| After the owner starts **Prepare release** | Verify the private candidate in 7.2–7.4 and present the evidence in 7.5. | Allow only temporary tester access. |
| After the owner starts **Deploy production** | Finish 7.5 on the same candidate. | Close access on failure or timeout. |

## 1. Agree on the shared contracts

Start here. One integrator owns the setting names, candidate schema, state transitions and common test fixtures in `deployment/` and `testing/deployment/`. Preserve the pending production verification tasks in `harden-production-deployment`.

- [x] 1.1 Run `python3 -B deployment/preflight.py` and `python3 -B deployment/domain_preview.py` offline. Separately verify the remote revision, owner ID, writers, plan features, AWS account, shared EU region, Neon project, account recovery and MFA. Confirm existing registration and renewal of `teawheel.com` at Český hosting. Save DNS records, nameservers, TTLs and DNSSEC state privately. Record redacted gaps, costs and rollback steps. Repeat read-only without mutations.
- [x] 1.2 Define the Compose and Lightsail profiles, secret recipients, health endpoints, release fingerprint, backup receipt and closed/private/public transitions. Add valid and invalid fixture tests, including mismatched controls and concurrent attempts. Document these contracts in the deployment guide.
- [x] 1.3 Add restartable setup checks with browser and CLI instructions for the implementing agent. Simulate an existing resource, interrupted login, denied charge and resource collision. Verify no duplicate provisioning, unrelated changes, leaked values or inferred authorization.

- [x] 1.4 Record the reviewed launch handoff and combined revision. Match all nine outcomes in the [launch schedule](../verify-public-launch-readiness/parallel-plan.md) to the responsible changes. Check for duplicate migrations, generated contracts, announcement versions and conflicting shared fixtures. Keep isolated local work moving during review.

## 2. Continuous verification

After group 1, the CI owner can work alongside groups 3 and 4. Own CI workflows and `frontend/verification/` runner selection only. Coordinate architecture checks and reference captures with current frontend work. Leave product stories, locale fixtures and wheel revisions with their owners.

- [x] 2.1 Add PR and main triggers, isolated read-only jobs, pinned tooling, full reference history, cleanup, sanitized reports and an aggregate required check. Test workflow lint, cancellation, fork isolation, docs-only changes, missing jobs and denied cloud access. Document the required check names and runner assumptions.
- [x] 2.2 Wire Python 3.12, Docker Compose v2, PostgreSQL 17 and the backend harness dependencies. Run its unit discovery, `python3 testing/backend/verify.py`, the `--strict` mode and `python3 testing/backend/upgrade.py`. Confirm Django tests, seed, HTTP, migrations, drift and schema validation appear in reports with zero findings and no missing cases.
- [x] 2.3 Establish pinned Linux visual references from the agreed clean revision. Review all 19 boards, preserve Mac hashes and tolerances and document the host selector. Demonstrate that unknown platforms, a missing story and deliberate pixel drift fail with actionable artifacts. Verify the Mac suite still passes.
- [x] 2.4 Run Node 24, locked npm dependencies and Chromium in CI. Verify `npm run verify:frontend` including `verify:design`, build, Storybook and coverage continuity. Run `npm run verify:journeys` against the disposable mock gateway with its generated admin. Preserve strict build and `NEXT_PUBLIC_API_VALIDATION=strict npm run api:verify` with its non-writing pair comparison, offline cases and real gateway tests. Reject stale or incomplete contract reports. Record platform, design-system coverage, four frontend quality decisions, TypeScript review, results and gaps.
- [x] 2.5 Build all three production images for `linux/amd64`, validate Compose isolation, and run `python3 -B -m unittest discover -s testing/deployment -v`, `python3 -B testing/deployment/rehearse.py` and `python3 -B testing/deployment/privacy.py`. Test cleanup after failure and deny PR promotion. Verify only trusted main builds produce eligible image archives and a digest manifest.
- [x] 2.6 Wire strict OpenSpec and workflow policy validation. Document job ownership and cost measurement. Demonstrate an intentional failure blocks the aggregate result without suppressing independent suites.

- [ ] 2.7 On the combined revision, compare approved operator and contact inputs, upstream rights and notice digest with the UI and API. Rebuild and run all checks. Prove a passing PR, preview build, stale document or different revision cannot be promoted. This blocks promotion, not fixture testing.
- [x] 2.8 Pin a successful protected main push across later merges. Keep the first launch under owner control. Check ancestry, workflow content, the exact run and both artifacts. Test concurrent updates, unrelated revisions, stale evidence and changed workflows without a live dispatch.

## 3. Runtime, Neon and the HTTPS edge

After group 1, the runtime owner edits `backend/config/`, the cloud gateway profile with the integrator owning the production Compose probe edit, cloud image definitions and their fixtures. Serialize changes to shared settings and Compose with the integrator. Coordinate migration fixtures with `add-czech-language`.

- [x] 3.1 Implement and document validated external connections, direct TLS verification, job-specific inputs and the existing Compose defaults. Test incorrect hosts, CA failures, missing secrets, rotation, redaction and no silent fallback.
- [x] 3.2 Adapt SQL role provisioning, runtime verification and backup grants. Rehearse fresh, populated, repeated, concurrent and interrupted setup with the existing advisory lock and atomic grants. Check seeding, sequence access, denied elevated privileges and absence of privileged inputs in serving containers.
- [x] 3.3 Remove repeated API database probes from production Compose and exclude them from Lightsail. Require fresh private readiness at startup, restart, release and on demand. Use database-free liveness thereafter. Test unresponsive workers, no queries during routine probes, pending migrations, outage, wake, bounded retries, no duplicate saves and denied public readiness. Document each signal and its consumers.
- [x] 3.4 Render the single-node deployment with loopback upstreams and one gateway endpoint. Add a constrained smoke test using the production images. Verify ordering, process recovery and the unchanged local, mock, legacy callback and production Compose paths.
- [x] 3.5 Implement and document the closed edge, tester access and trusted gateway. Check v2 discovery, negotiated conditional writes, Link, problem responses, no-store, hidden operational paths and retired v1 404 before redirects. Test denial through default and alternate origins, forged addresses and staff headers, expired tester access, stale edge state, redirects, callback returns, cache policy, rate classes and log privacy.
- [x] 3.6 Run the backend verification commands from 2.2. Record access, transaction and compatibility evidence for the affected callers, the seven backend review questions, skips and any exceptions with owner, scope, reason, evidence and removal condition.
- [x] 3.7 Add a repeatable five-browser interaction check using real responses and the existing tasting wheel journey. Document the four device and database groups from design decision 6. Test visible selection, timeout, nearest-rank p75, missing evidence and limits exactly at and above 2.5 seconds. Keep real cloud tests outside PR jobs.
- [x] 3.8 Replace fixed journal sessions on Lightsail with the verified AWS signing helper. Test refresh, rejected certificates, interrupted delivery, retry and unchanged Compose behavior. Run the backend and deployment checks.
- [ ] 3.9 Verify renewal and certificate replacement on the private installation. Test expiry alerts, revocation, retries and denied access to unrelated records before release.

## 4. Independent backups and recovery

After group 1, the recovery owner can work alongside groups 2 and 3 in dedicated recovery scripts, workflows and fixtures. Consume the agreed read-only role and receipt. The runtime owner controls SQL grants.

- [x] 4.1 Add the daily and pre-migration backup workflow, encrypted private versioned storage configuration, 30-day lifecycle and integrity receipt. Document retention and restore commands. Test read-only access, writer delete denial, expected tables, checksums, truncation, expiry and cleanup after interruption.
- [x] 4.2 Implement immediate failure alerts and an independent AWS freshness monitor. Simulate a skipped run, a copy older than 26 hours and an overdue drill. Verify a fresh valid receipt clears the alarm and invalid receipts do not.
- [x] 4.3 Automate the pre-launch and monthly restore drill using a separate recovery identity and an isolated empty database. Test refusal of populated targets and untrusted copies, validate record counts, links, history, grants, sequences and readiness. Verify cleanup and record elapsed time and the rollback procedure for newer writes.

- [ ] 4.4 Integrate the retention replay from the launch work. Exercise an older private backup with an independently verified watermark, account deletion, trash purge, grant revocation and restored sessions. Verify idempotence, isolation, preserved unrelated data and no success receipt on missing or inconsistent evidence. Repeat on the authorized host before launch.

## 5. Owner-controlled delivery

After groups 2–4, the integrator owns release workflows, role policies, the cloud adapter to `deployment/release.py`, final CI wiring and operator instructions. Use disposable environments until group 6.

- [x] 5.1 Implement the protected reusable workflows, scoped OIDC roles and owner-only dispatch checks. Test alternate writers, bots, incorrect repository/ref, unauthorized callers, inherited reruns, missing conditions and unavailable environment reviewers. Verify the initial disabled policy rejects all automatic release attempts.
- [x] 5.2 Implement trusted main run selection, artifact verification, versioned image registration and candidate locking. Test stale, expired, missing, mutable, untrusted or mismatched images and overlapping runs. Verify the setup jobs and API use the same validated backend image.
- [x] 5.3 Connect owner-authorized preparation to the closed gate, drain, current backup, migration, private startup and candidate report. Simulate failed backups, partial migrations, unhealthy starts and cancelled runs. Verify the gate stays closed and retries require a new decision.
- [x] 5.4 Extend the release checker with independent cloud inspection and protected evidence storage. Preserve every Compose control and check readiness independently of liveness. Test publication denial for missing, stale or failing performance evidence in any group. Verify both adapters reject a failed or missing check, a changed identity, local results submitted as production evidence and approval before verification.
- [x] 5.5 Wire first publication and rollback to conditional gate changes. Verify fresh owner approval, revalidation, exact deployed identity, drift and replay rejection, post-release smoke checks and safe closure on failure. Prove neither preparation nor a backup role can open access.
- [x] 5.6 Include the new cloud, recovery and release tests in required CI. Update the root README and operator guide with the two owner actions, downtime, status, recovery and cost limits. Rehearse the documented flow against fakes from a clean checkout, including a failed publication and rollback.

- [x] 5.7 Queue each protected main merge. Verify its PR and exact CI before credentials. Connect private preparation, independent evidence and automatic publication with separate roles. Test enablement, source rejection, stale or concurrent revisions, replay, drift, timeout, failure and stop controls. Update the operator guide.

## 6. Agent-led provider setup

After the local controls in group 5, the agent performs the actual configuration via authenticated tools and browser sessions. Resume from 1.1 and 1.3. Pause dependent work only for owner authorization, account challenges, spending or release decisions. Keep public access closed.

- [x] 6.1 Verify the intended remote and reviewed revisions before publishing any authorized changes. Configure Actions, restricted workflow access, available branch rules and required checks. Record any plan limitations. Confirm enforcement on a real passing and failing PR and compare actual usage with the budget.
- [ ] 6.2 Verify regional rates and allowances before each billable step. Include DNS, CloudFront Functions and KeyValueStore, domain renewal, email, tax and other costs in the $15 hosting and $25 overall monthly review. Obtain scoped cost approval, configure budgets and verify alert delivery. Check that unknown prices, an incompatible tier or a denied charge cannot cause a purchase, second node or weaker gate.
- [ ] 6.3 Configure AWS OIDC, scoped roles, protected parameters, evidence storage and restricted audit access. Verify allowed and denied role assumptions with harmless checks. Exercise canary secret handling across provider history, runner output and logs before supplying real credentials.
- [ ] 6.4 Provision Neon Free PostgreSQL 17 and configure separate identities via the setup channel. Verify real TLS, role boundaries and idempotent migrations on isolated data. Configure quota monitoring and prove an alert without exhausting the project.
- [ ] 6.5 Configure S3 retention, daily backups, monthly restores and the independent alert destination. Verify effective access, run a protected backup and restore with isolated data, demonstrate receipt of failure and stale alerts and confirm cleanup. Record the next scheduled checks.

### Domain and protected setup in parallel

- [ ] 6.6 Confirm local delivery to `support@teawheel.com` and `privacy@teawheel.com`. Remove only the two approved personal forwarding rules. Retest both mailboxes, spam monitoring, authenticated replies and private address protection. Verify automatic DKIM rotation remains active. Supply redacted outcomes to legal 1.2–1.3 and account 4.2.
- [ ] 6.7 Verify ACM coverage for `www.teawheel.com` in `us-east-1` and the renewal CNAME at Český hosting. Retain the old certificate evidence as history. Compare the [registration URLs](../../../deployment/DOMAIN.md#website-and-sign-in) with the new origin. Verify GitHub configuration and keep Google and Facebook off. Reserve live checks for 7.4.
- [ ] 6.8 Using 6.1–6.5, review and install the protected [account bindings](../../../deployment/DELIVERY.md#duties-that-still-require-protected-setup) outside the application. Verify pinned workflows, role separation, independent observations, image registration and failure handling on isolated inputs. Repeat resource checks that need the real service in 7.1. Keep each privileged switch off until its own checks and authorization pass. Prove setup cannot dispatch, migrate or publish.

### First private test window

- [ ] 6.9 When ready for private tests and costs are approved, provision or reuse one Lightsail Small node (0.5 shared vCPU, 1 GB). Leave a new service empty. Bind its HTTPS endpoint to the closed CloudFront distribution, configure staff verification and sanitized monitoring, and verify gate readback, TLS and denial before changing www. Record costs and rollback handles. Do not deploy the application.
- [ ] 6.10 Require 6.6–6.9. Record the www RRset and TTL. Rehearse rollback and verify DNSSEC, renewal and mail records. After authorization set the www CNAME to the closed distribution. Keep the bare domain and delegation unchanged. Verify external DNS, HTTPS denial and both mail round trips. Restore the saved www records on failure.

## 7. Combined verification and owner decisions

Require the integrated handoff, promotable revision and authorized private setup before preparation. Collect host-dependent outcomes from groups 1–6 while access stays closed. Before admission, reconcile the launch checklist, conditional decisions and hardening evidence with the exact current candidate. Use the actual candidate and intended host for live controls. Leave any unobserved result pending. The owner initiates both first-launch decisions. The agent operates the tests, collects evidence and verifies the outcome.

- [ ] 7.1 After parallel changes land, repeat preflight and 2.7 on clean, reviewed main. Confirm the trusted run, workflow pins, effective account bindings, verified origin and contacts, artifacts, billing and recovery readiness. Reject stale or preview inputs. Present the revision, estimated interruption and recovery target. Verify that CI completion leaves the running service unchanged.
- [ ] 7.2 After the owner invokes **Prepare release**, verify closed access, a fresh pre-change recovery point for existing data, serial setup, private readiness, backup and successful isolated recovery. Compare deployed identities to the manifest. Verify denial of application routes at the Lightsail and CloudFront default hosts and for ordinary visitors at the canonical host. Test the 15-minute maximum tester lifetime, expiry and revocation per [edge procedure](../../../deployment/EDGE.md#admission-and-revocation). Verify public denial throughout testing and while waiting for the owner.
- [ ] 7.3 Verify Lightsail startup, idle and burst memory, CPU, slow requests, restarts and errors. Observe Neon suspension beyond five idle minutes with monitors active, wake and successful reads and saves. Run 3.7 on the private Small candidate with desktop and mobile browsers, both awake and after confirmed suspension. Require at least four bursts of five visits per group, p75 at most 2.5 seconds and zero errors. Attach all four results to the candidate and block publication on any gap or failure. Compare measured usage and projected transfer with free allowances and the approved bill.
- [ ] 7.4 Collect evidence from the production candidate with public access closed for [hardening tasks 5.3 and 5.4](../harden-production-deployment/tasks.md) and every release control. Include deploy warnings, TLS and HSTS disposition, private origins, cookies, CSRF, live flows for every enabled provider, denial evidence for every disabled provider, browser policy, staff MFA and recovery, per-client budgets and a redacted alert receipt. Verify missing evidence prevents publication.
- [ ] 7.5 Present the verified candidate ID, revision, checks and rollback target. Confirm the application stays private while the owner waits. Only after the owner invokes **Deploy production**, revalidate approval, identity and the `test` state. Verify the canonical public journey within the 120-second window and require the unchanged gate version for continued access. Verify alert state and recovery reference. Record the outcome or confirm closure and report the blocker.

- [ ] 7.6 After verified first publication, measure real deployment cost and downtime. Verify independent per-revision inputs, evidence producers, permissions, workflow hashes and queue operation. Enable deployment on merge only after these checks pass. Observe a subsequent PR through public smoke, verify stop and recovery and record the result.
