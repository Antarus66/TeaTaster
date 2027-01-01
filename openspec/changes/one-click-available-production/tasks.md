# Tasks

The coordinator owns shared contracts, canonical task updates, lifecycle actions and integration. Each packet has one owner for its exclusive paths; other packets consume its reviewed interface. Live account work is serialized to preserve traffic and avoid conflicting policies. Evidence excludes credentials and customer data.

## 1. Inventory and select a safe topology

Packet 1.1–1.3: coordinator; no implementation writes; context `deployment/HOSTING.md`, `DELIVERY.md`, `EDGE.md`, `PROVIDER-BINDINGS.md`, `DRILL.md` and the active deployment changes. Record private readbacks separately.

- [x] 1.1 Recheck protected main, CI, provider identities, deployed revision, release switches, controller versions, gate, ledger, database and recovery; verify each finding against live readbacks and record discrepancies.
- [x] 1.2 Establish the current installation's backup, removal journal, restore and monitor status; reconcile first-install requirements and gate/ledger divergence from independent evidence, with no fabricated state or production mutation.
- [x] 1.3 Verify the existing single Small node, compare the cost with the hosting limit and document the selected topology. Retain the full budget check for commissioning.

## 2. Interfaces and independent verification

Packet 2.1–2.3 use the existing single-service interfaces. Offline changes can proceed alongside inventory. Live commissioning requires all of group 1. The coordinator owns controller, workflow and shared contracts. Read deployment/DELIVERY.md, EDGE.md, PROVIDER-BINDINGS.md and the delta.

- [x] 2.1 Validate prepared configuration, ledger and edge identity before maintenance. Test denied or stale reads, conditional closure and preservation of traffic on preflight failure.
- [x] 2.2 Define fresh revision-bound review, evidence, refresh and pinning authority with separate roles; test forged evidence, cross-revision records, stale sources, role escalation and failed refresh.
- [x] 2.3 Reconcile the existing maintenance, first-install and rollback specs and runbooks with the accepted design; validate compatible behavior and update overlapping change ownership without claiming unfinished tasks complete.

## 3. Build isolated release and recovery automation

Packet 3.1–3.3: release infrastructure owner; exclusive implementation paths `deployment/provider/`, worker packages and corresponding deployment tests, excluding coordinator-owned contracts. Requires group 2 interfaces; context `PROVIDER-BINDINGS.md`, `DRILL.md` and contract fixtures.

- [x] 3.1 Implement and package the scoped controller and operation targets, independent source refresh and pinning; verify exact versions, role boundaries, freshness, retry behavior and denial cases in isolated tests.
- [x] 3.2 Implement isolated registration and maintenance worker launch, supervisor, watchdog and cleanup; exercise timeout, duplicate claim, lost response, teardown, locks and unauthorized caller scenarios.
- [ ] 3.3 Implement and test independent traffic, inspection, readiness, backup, journal, restore and monitor evidence producers; verify actual delivery, source identity, expiry and failure reporting with synthetic data.

## 4. Compatible deployment and data transition

For 4.1 the manual baseline packet owns the conditional importer, controller and lease checks and dedicated tests. The isolated provider rehearsal packet owns its separate test runner and fixtures. Both use the group 2 contracts. The coordinator handles live execution after review. For 3.3 verify the committed removal stream under an independent source lock, then confirm a real isolated restore and monitor reading. Preserve accounts even on the first transition.

Packet 4.1–4.3: traffic and data owners work on separate paths after group 2; coordinator integrates shared contracts. Traffic owns edge/routing and tests; data owns deployment migration checks and tests. Backend code changes require `backend/AGENTS.md`, `openspec/architecture.md` and `python3 testing/backend/verify.py`.

- [ ] 4.1 Verify private replacement on one service, origin isolation, propagation, interrupted admission, sessions and explicit reversal. Measure total time and observed downtime separately.
- [x] 4.2 Verify migration compatibility and fenced writer ownership with tests for drain, retries, destructive migration rejection and preservation of newer writes.
- [x] 4.3 Integrate fresh evidence, existing protected CI and the one-run workflow. Test exact SHA, stale checks, unauthorized actor, preflight failure with traffic preserved and no second approval.

## 5. Commission and verify

Packet 5.1–5.3: coordinator and one live provider operator; prerequisite groups 1–4. Serialize live writes and keep release disabled until independent readbacks, scoped IAM and rehearsals pass.

- [ ] 5.1 Rehearse end to end on isolated synthetic resources, including restored data, independent writer denial, timeouts, worker cleanup, traffic rollback and cost measurements; record results and unresolved gaps.
- [ ] 5.2 Provision the approved topology, scoped roles, workers, numbered targets and evidence bindings; compare real readbacks and positive/negative access checks to the reviewed configuration and verify recovery without changing public traffic prematurely.
- [ ] 5.3 Run deployment unit and policy suites, required backend checks where changed, strict OpenSpec validation and GitHub required checks; verify the complete candidate release path with isolated inputs, including private and public journeys, rollback readiness and measured cost. Record the remaining production activation prerequisites.

## Workflow follow-up

- Keep the proposal PR open during Apply. After verification, archive the change, complete required review and checks, merge and immediately fast-forward the local main checkout; verify the merge ancestor.
- Once merged main has passed its required checks and all live prerequisites are independently verified, enable the switch and run one owner dispatch. Verify the exact live revision, public journeys, independent traffic observations, rollback readiness and incurred cost.
