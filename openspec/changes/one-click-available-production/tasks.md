# Tasks

The coordinator owns shared contracts, canonical task updates, lifecycle actions and integration. Each packet has one owner for its exclusive paths; other packets consume its reviewed interface. Live account work is serialized to preserve traffic and avoid conflicting policies. Evidence excludes credentials and customer data.

## 1. Inventory and select a safe topology

Packet 1.1–1.3: coordinator; no implementation writes; context `deployment/HOSTING.md`, `DELIVERY.md`, `EDGE.md`, `PROVIDER-BINDINGS.md`, `DRILL.md` and the active deployment changes. Record private readbacks separately.

- [ ] 1.1 Recheck protected main, CI, provider identities, deployed revision, release switches, controller versions, gate, ledger, database and recovery; verify each finding against live readbacks and record discrepancies.
- [ ] 1.2 Establish the current installation's backup, removal journal, restore and monitor status; reconcile first-install requirements and gate/ledger divergence from independent evidence, with no fabricated state or production mutation.
- [ ] 1.3 Compare at least current Lightsail, separately addressable candidate capacity and a supported managed alternative for cost, traffic, rollback, migration, privacy and operational complexity; verify Frankfurt pricing and budget, select a feasible topology and document the decision or stop on an unresolved authorization or budget gap.

## 2. Interfaces and independent verification

Packet 2.1–2.3: coordinator owns release contracts and shared workflow/edge files; prerequisites 1.1–1.3. Context `deployment/`, `testing/deployment/`, the delta and the active release changes. Stable interfaces must be reviewed before packets 3 and 4 consume them.

- [ ] 2.1 Define the serving/candidate identities, private ingress, traffic selector, promotion, failback, lock and independent observer contracts; verify access denials, conditional writes and multi-location propagation using synthetic fixtures.
- [ ] 2.2 Define fresh revision-bound review, evidence, refresh and pinning authority with separate roles; test forged evidence, cross-revision records, stale sources, role escalation and failed refresh.
- [ ] 2.3 Reconcile the existing maintenance, first-install and rollback specs and runbooks with the accepted design; validate compatible behavior and update overlapping change ownership without claiming unfinished tasks complete.

## 3. Build isolated release and recovery automation

Packet 3.1–3.3: release infrastructure owner; exclusive implementation paths `deployment/provider/`, worker packages and corresponding deployment tests, excluding coordinator-owned contracts. Requires group 2 interfaces; context `PROVIDER-BINDINGS.md`, `DRILL.md` and contract fixtures.

- [ ] 3.1 Implement and package the scoped controller and operation targets, independent source refresh and pinning; verify exact versions, role boundaries, freshness, retry behavior and denial cases in isolated tests.
- [ ] 3.2 Implement isolated registration and maintenance worker launch, supervisor, watchdog and cleanup; exercise timeout, duplicate claim, lost response, teardown, locks and unauthorized caller scenarios.
- [ ] 3.3 Implement and test independent traffic, inspection, readiness, backup, journal, restore and monitor evidence producers; verify actual delivery, source identity, expiry and failure reporting with synthetic data.

## 4. Compatible deployment and data transition

Packet 4.1–4.3: traffic and data owners work on separate paths after group 2; coordinator integrates shared contracts. Traffic owns edge/routing and tests; data owns deployment migration checks and tests. Backend code changes require `backend/AGENTS.md`, `openspec/architecture.md` and `python3 testing/backend/verify.py`.

- [ ] 4.1 Build the selected isolated candidate and conditional promotion/failback path; test origin bypass denial, propagation, simultaneous requests, cookies, sessions, failure and interrupted switches.
- [ ] 4.2 Implement migration compatibility gates and fenced background worker ownership; test overlapping old/new versions, retries, destructive migration rejection, rollback and preservation of newer writes.
- [ ] 4.3 Integrate fresh evidence, existing protected CI and the one-run workflow; test exact SHA binding, missing and stale checks, unauthorized actor, failure with old service available and no second approval.

## 5. Commission and verify

Packet 5.1–5.3: coordinator and one live provider operator; prerequisite groups 1–4. Serialize live writes and keep release disabled until independent readbacks, scoped IAM and rehearsals pass.

- [ ] 5.1 Rehearse end to end on isolated synthetic resources, including restored data, independent writer denial, timeouts, worker cleanup, traffic rollback and cost measurements; record results and unresolved gaps.
- [ ] 5.2 Provision the approved topology, scoped roles, workers, numbered targets and evidence bindings; compare real readbacks and positive/negative access checks to the reviewed configuration and verify recovery without changing public traffic prematurely.
- [ ] 5.3 Run deployment unit and policy suites, required backend checks where changed, strict OpenSpec validation and GitHub required checks; verify the complete candidate release path with isolated inputs, including private and public journeys, rollback readiness and measured cost. Record the remaining production activation prerequisites.

## Workflow follow-up

- Keep the proposal PR open during Apply. After verification, archive the change, complete required review and checks, merge and immediately fast-forward the local main checkout; verify the merge ancestor.
- Once merged main has passed its required checks and all live prerequisites are independently verified, enable the switch and run one owner dispatch. Verify the exact live revision, public journeys, independent traffic observations, rollback readiness and incurred cost.
