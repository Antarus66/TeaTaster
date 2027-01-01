# Tasks

## 1. Django settings

Subagent A starts immediately alongside groups 2–4. A owns backend/config, accounts tests and README, and testing/deployment/test_config.py. Use the [shared states and ownership](design.md#parallel-work-and-handoffs).

- [ ] 1.1 Implement the optional SMTP input policy without changing mandatory API keys. Test all three states, omitted settings, conflicting flags, mixed channels, wrong endpoint, invalid sender, missing credentials and independent flag credentials with synthetic inputs.
- [ ] 1.2 Connect validated inputs to Django SMTP while preserving file mode and local console mail. Verify TLS, timeout, mandatory verification, unavailable delivery and login-only discovery in settings and accounts tests. Update the account README with both credential paths.

## 2. Lightsail delivery

Subagent B starts immediately using synthetic profiles. B owns deployment/cloud.py, deployment/provider, their tests and PROVIDER-BINDINGS.md. Only the combined check needs A's production settings.

- [ ] 2.1 Extend the reviewed profile and Lightsail builder. Document the optional inputs. Test the three states, versioned references before secret reads, rejection of stale references and exact final recipients after resolution.
- [ ] 2.2 Verify inspector redaction with harmless markers. Test that web, gateway, setup, migration, backup, retention and recovery receive no SMTP credentials. Pass the inspected configuration and version examples to C for comparison.

## 3. Release evidence

Subagent C starts immediately with synthetic candidate records. C owns deployment/release.py, deployment/controller.py, their tests and release checklist documentation.

- [ ] 3.1 Document and test mail applicability from the inspected configuration. Prove a private candidate can be prepared before inbox proof and disabled or login-only releases need no delivery proof.
- [ ] 3.2 Require fresh matching submitted and independently verified results at publication and the last admission check. Test valid, missing, expired, wrong-version, sandbox-only and changed-after-review cases. Verify controller redaction with canaries.

## 4. Autonomous preparation

The coordinator starts alongside A–C. Own the runbook, setup checks and HOSTING.md. Assign available workers independent reviews immediately. Keep authenticated changes and shared edits with one writer.

- [ ] 4.1 Inspect accessible AWS, DNS, access and billing state read-only. Prepare a redacted diff including Frankfurt plan and effective date, shared pool, quotas and costs at 1,000 and 10,000 recipients. Verify the total against hosting limits and list inaccessible checks separately.
- [ ] 4.2 Prepare the DNS diff, IAM policy, production-access request, feedback and privacy review, alert thresholds, controlled inbox plan and rollback. Validate with synthetic data. Bundle only missing authority or owner actions and verify that no credentials are requested in chat.
- [ ] 4.3 Document and rehearse resumable setup. Simulate an interrupted write, pending DNS, AWS review, provider challenge and conflicting record. Verify independent work proceeds, progress is private and rerunning does not duplicate actions.

## 5. Provider preparation

Start each operation as soon as its group 4 inputs and specific authority are available. Groups 1–3 and 6 can proceed during provider waits. The coordinator performs authorized changes, delegates independent checks and verifies each result before recording it.

- [ ] 5.1 Confirm effective à la carte pricing, region, account, budget and shared IPs. Preserve DNS, configure Easy DKIM and verify the sender, alignment and unchanged human mail routes. Monitor propagation and submit the authorized SES production request when eligible. Track approval independently.
- [ ] 5.2 While awaiting DNS or provider review, check restricted access to current and historical deployments with harmless markers. After access checks and sender setup, provision the scoped regional principal and pinned credential. Confirm another sender is denied.
- [ ] 5.3 Prepare feedback and alerts alongside 5.1–5.2. Verify suppression, restricted feedback delivery, cost and volume alerts and operator response with authorized controlled tests including the SES simulator. Record remaining external waits without blocking offline checks.

## 6. Combined offline verification

The coordinator integrates groups 1–3 as results arrive. Use isolated test resources and run independent suites concurrently. No live provider dependency applies.

- [ ] 6.1 Compare the workers' state examples and verify the combined profile through the actual builder, Django settings and release controls. Rehearse rotation, evidence invalidation and login-only rollback using synthetic credentials. Verify no marker leakage.
- [ ] 6.2 Run `python3 testing/backend/verify.py`, `python3 -B -m unittest discover -s testing/deployment -v` and the existing password gateway journeys. Record verification, recovery, rate limiting, delivery failure, rollback and social sign-in results separately from live readiness.

## 7. Closed candidate verification

Join groups 5 and 6 only here. Use the reviewed private service bindings, authorized test recipients and established production release process.

- [ ] 7.1 Verify Frankfurt production access, effective pricing, DNS, monitoring, permissions and the login-only fallback before starting the final timed candidate. Confirm actual workload recipients and private access controls.
- [ ] 7.2 On the closed candidate verify STARTTLS, real verification and reset delivery, aligned DKIM and DMARC, canonical links and login outcomes. Recheck human mail. Supply redacted candidate-bound results and confirm the existing release process blocks invalid evidence without introducing a second owner dispatch.
