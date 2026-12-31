# Tasks

## 1. Establish the provider contract

Start independently in testing/deployment/test_provider_bindings.py and deployment/PROVIDER-BINDINGS.md. One integrator owns both paths throughout.

- [x] 1.1 Document the identity and target matrix, rollback procedure and evidence fields. Check them against DELIVERY.md, DRILL.md and the actual workflow inputs.
- [x] 1.2 Add synthetic contract tests for all four workloads and the controller interface. Verify mismatched targets, extra fields, stale evidence and duplicate initialization fail.
- [x] 1.3 Render trust, recovery and evidence policies offline. Compare every allowed action and denial against the matrix and record unsupported claims.

## 2. Build the separate provider layer

After group 1 the provider package owner can work independently of account setup in deployment/provider/tea_host and its tests and runbook.

- [x] 2.1 Implement storage, github_token and protections. Test conditional lock races, failed reads, changed writers, stale workflow pins, false owner claims and failed CI with isolated fixtures.
- [x] 2.2 Implement site observations and operations for every Controls call. Verify stale costs, quota, credentials, gate, backup, setup, admission and smoke evidence block progression.
- [x] 2.3 Connect the isolated image worker. Test digest mismatch, worker timeout, cleanup and absence of Docker or registration authority in the controller.
- [x] 2.4 Rehearse packaging and rollback. Record reviewed source, ZIP and layer digests and prove an unqualified or wrong function version fails.

- [x] 2.5 Reduce repeated CloudFront requests with bounded polling. Rehearse unchanged closure, timeout and single submission. Prepare a limited S3 gateway route for eligible traffic and verify the cost assumptions offline.

## 3. Establish AWS access

After group 1 one operator owns live provider edits through group 6. Group 2 can proceed independently. Keep changes to shared workflows and policy generators with deploy-lightsail-neon.

- [ ] 3.1 Verify deploy-lightsail-neon 1.1 and 6.1–6.2 against current recovery access, main protections, green revision, workflow hashes and both spending limits. Record gaps before granting access.
- [ ] 3.2 Confirm scoped authority and configure GitHub OIDC and separate recovery, execution, audit and setup permissions. Verify supported claim enforcement and denied cross-role access with harmless probes. Leave release invocation ungranted.
- [ ] 3.3 Configure restricted evidence storage and credential references. Verify TLS, encryption, versioning, conditional writes and denied unrelated reads. Verify access to logs, history and service descriptions and verify redaction of outputs. Use harmless values where access remains unverified. Bind the release to the review digest.
- [ ] 3.4 Save private policy readbacks and revocation instructions. Confirm a second comparison proposes no unexpected writes.
- [x] 3.5 Bind the journal to one certificate, trust anchor, profile and role. Reject fixed AWS sessions. Test role scope and wrong targets with isolated inputs.
- [ ] 3.6 Verify owner control of the authority key, backup and signing procedure. For an approved connected device, test that signing stops if network isolation fails. After separate approval, check the installed trust, credential handling, expiry warnings, replacement, revocation and outstanding sessions. Record redacted evidence.

## 4. Configure Neon

After group 3 the operator owns Neon grants and database parameters. The parent retains database tooling and production migration ownership.

- [x] 4.1 Verify the Frankfurt database fingerprint, PG17, Free quotas and direct TLS. Confirm certificate mismatch rejection and document connection limits.
- [ ] 4.2 Use the existing setup functions to provision migration, runtime and backup roles. Check effective privileges, inherited memberships, failed escalation and owner isolation.
- [ ] 4.3 Exercise transactional retries, repeat migrations and reader grants on isolated data. Verify runtime writes, denied runtime DDL and denied backup mutation.
- [ ] 4.4 Deliver only verified credential paths through scoped SecureString references. Rehearse rotation and rollback with markers and save a redacted role report.

## 5. Verify recovery automation

After group 4 the operator owns recovery configuration, monitor and drill receipts. Leave the parent workflow sources unchanged.

- [ ] 5.1 Bind backup and drill targets separately. Verify daily and monthly UTC triggers, hourly monitoring, backup-only lifecycle and independent SNS delivery configuration with recurring work disabled.
- [ ] 5.2 Run a protected isolated backup and restore. Verify the exact archive version, replay later removals twice and confirm erased accounts, purged records, sessions and revoked links stay inaccessible.
- [ ] 5.3 Test missing journal events, stale heads, failed and missed runs and over-age versions. Verify failed checks, withheld success receipts and independent alert delivery to the approved destination.
- [ ] 5.4 Record recovery timings, cleanup proof, trigger rollback and switch state. Require separate recurring authorization and verified live prerequisites for activation. Hand pending activation to the parent.

## 6. Integrate the numbered controllers

Groups 2 and 5 must pass before the operator installs private Lambda bindings and final invocation policies.

- [ ] 6.1 Verify the private S3 gateway policy, routing, allowed and rejected transfers and actual savings before relying on them. Install reviewed versions with independent GitHub read access. Verify exact invoked ARNs, hashes, environment restrictions, bounded execution and isolated worker connectivity.
- [ ] 6.2 Bind each release role to its own numbered target. Verify positive and negative policy checks without dispatch and confirm neither caller can change evidence, secrets or traffic.
- [ ] 6.3 Verify closure before one-time lock initialization. Test contention and interrupted setup on isolated inputs, confirm redacted audit failures and record the recovery procedure.

## 7. Check the combined setup

After group 6 the integrator owns the combined report only. The parent retains all candidate and launch decisions.

- [ ] 7.1 Run python3 -B -m unittest discover -s testing/deployment, python3 -B testing/deployment/workflows.py, python3 testing/backend/verify.py and the private binding suite. Verify strict OpenSpec validation.
- [ ] 7.2 Reconcile independent readbacks against the pinned configuration. Report live, isolated and pending checks separately for deploy-lightsail-neon 6.3–6.5, 6.8 and 7.1. Confirm no release dispatch, production migration, traffic change or unauthorized schedule.
