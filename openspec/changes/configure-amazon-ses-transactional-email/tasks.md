# Tasks

## 1. Production mail settings

Offline work can start now against the merged account flow. The backend owner coordinates exclusive edits to backend/config with complete-production-authentication.

- [ ] 1.1 Define the disabled, login-only and account-mail states in the shared configuration policy. Cover omitted settings, conflicting flags, mixed channels, wrong endpoint, invalid sender, missing credentials and independent flag credentials with synthetic tests.
- [ ] 1.2 Connect validated managed inputs to Django SMTP while preserving file mode and local console mail. Verify TLS, timeout, mandatory verification, unavailable delivery and login-only discovery in settings and accounts tests. Update the account README with both credential paths.

## 2. Lightsail and release controls

After group 1, serialize provider and controller changes with bind-private-deployment-services and harden-production-deployment. This group owns only the mail additions to deployment code and testing/deployment.

- [ ] 2.1 Extend the reviewed profile, versioned reference checks and Lightsail builder. Document the optional inputs in the provider guide. Test exact secret sets, stale references, wrong recipients and all three states in the provider and cloud suites.
- [ ] 2.2 Verify the final API environment and controller and inspector redaction with canaries. Test that web, gateway, setup, migration, backup, retention and recovery receive no SMTP credentials. Document the historical access review in HOSTING.md.
- [ ] 2.3 Require candidate-specific mail evidence for public use in existing release controls. Document redacted fields and test missing, stale, wrong-version, sandbox-only and valid evidence plus an unchanged mail-off release.

## 3. Operator preparation

The deployment owner can write the mail runbook alongside group 1. Coordinate DNS documentation with deploy-lightsail-neon and privacy evidence with verify-public-launch-readiness.

- [ ] 3.1 Document Frankfurt à la carte selection, plan effective dates, shared IPs, quota review and incremental costs. Recalculate 1,000 and 10,000 recipient examples against the current rate and check that pending plan changes block activation.
- [ ] 3.2 Document subdomain verification, DNS preservation, DMARC, restricted regional SMTP permissions, credential rotation and revocation. Review a synthetic DNS diff and policy example for unrelated changes or excessive access.
- [ ] 3.3 Define suppression, notification access and retention, alert thresholds, response steps and controlled inbox tests. Walk through simulated abuse and rollback using the runbook and verify that the evidence template excludes mail content and secrets.

## 4. Combined offline verification

After groups 1–3, the integrator checks the complete delivery path with substitutes before any provider action.

- [ ] 4.1 Run `python3 testing/backend/verify.py`, `python3 -B -m unittest discover -s testing/deployment -v` and the existing password gateway journeys. Record results for verification, recovery, rate limits, delivery failure, login-only rollback and unchanged social sign-in.
- [ ] 4.2 Rehearse profile rotation, rejection of old evidence and rollback with synthetic credentials. Verify no marker leakage and record offline results separately from live readiness.

## 5. Authorized production verification

After offline checks, obtain specific authorization for live changes and sending. Use the reviewed private service bindings and coordinate the closed candidate with prepare-first-production-release. Keep public access under the existing release process.

- [ ] 5.1 Confirm account, region, effective à la carte plan, costs and shared pool. Save existing DNS, verify the sender with Easy DKIM and check authoritative records and both human inboxes in both directions. Record redacted results.
- [ ] 5.2 Verify access to current and historical deployments with harmless markers before supplying any secret. Provision the restricted regional principal and pinned credential. Confirm another sender is denied and inspect all workload recipients.
- [ ] 5.3 Verify suppression, restricted feedback delivery, cost and volume alerts, and operator response with controlled tests including the SES simulator. Verify production access in Frankfurt before approving public mail.
- [ ] 5.4 Rehearse login-only rollback on the closed service. On the final closed candidate check STARTTLS, real verification and reset delivery, aligned DKIM and DMARC, canonical links and login outcomes. Recheck human mail, record redacted candidate-bound results and confirm release refuses invalid evidence.
