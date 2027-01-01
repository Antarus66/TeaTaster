# Tasks

## 1. Production configuration and launch contract

Start here. The integrator owns the launcher, `compose.production.yaml`, shared Django settings, fixture interfaces and the deployment section of the root README. Coordinate README edits with `refine-tasting-view-tabs` and `redesign-tasting-sign-in`.

- [x] 1.1 Define the [configuration contract](design.md#1-validate-a-standalone-production-configuration) with a secret-free input example and isolated test fixtures. Verify the origin, service identities, credential recipients, ingress and budget settings can be validated without real credentials.
- [x] 1.2 Implement preflight and process startup validation. Test missing, blank, weak, sample and reused credentials, malformed origins, debug mode and local callback settings. Assert invalid startup names the setting, leaks no fixture value and performs no database setup.
- [x] 1.3 Add the dedicated production file and launch command with isolated networking, scoped secrets and built images. Inspect resolved production, base, default development, GitHub and test configurations in tests. Verify production excludes local features and public service ports, the base build stays isolated and image builds require no production secrets.
- [x] 1.4 Replace the old production instructions and document setup ordering, rotation and the distinction between local and release checks. Run the documented preflight on valid and invalid disposable inputs and verify its exit status and redacted output.

## 2. Database and readiness

After group 1, work independently of group 3 in `deployment/database/`, the internal probe and database test fixtures. Route shared Compose and settings edits through the integrator.

- [x] 2.1 Implement serialized, repeatable provisioning, migration, seeding and grant reconciliation. Test an empty PostgreSQL 17 volume, a second run and a subsequent migration. Verify one initialized catalog, usable sequences, session and tasting operations and authorized catalog edits.
- [x] 2.2 Gate API startup on effective runtime permissions. Verify direct and inherited administrative authority, ownership, schema writes and migration-history writes are prohibited. Confirm invalid grants block admission and the API lacks privileged secrets.
- [x] 2.3 Implement and document the existing-volume transition, backup and rollback. Rehearse on an isolated restored fixture. Interrupt and retry setup, verify accounts, share links and historical tastings, and show that old credentials no longer grant application access. Verify a separate restore before accepting the procedure.
- [x] 2.4 Make the internal probe use the configured Host with the loopback connection. Test domain-only startup, pending migrations, unavailable database, redirect rejection and recovery. Verify gateway startup waits for a successful readiness response.

## 3. HTTPS, account access and traffic policy

After group 1, work independently of group 2 in `deployment/gateway/`, proxy fixtures and account integration tests. The integrator wires shared settings and service definitions. Keep frontend auth journeys under the ownership of `redesign-tasting-sign-in`.

- [x] 3.1 Implement the production gateway and document the edge contract. Test canonical HTTP redirection, HTTPS without loops, rejection of unknown hosts, sanitized forwarding information, restricted upstream reachability and denial of public readiness and debug docs.
- [x] 3.2 Configure production proxy trust and cookie security. With test-only provider fixtures verify all three registered callback addresses at authorization and exchange, repeat login, failed state, cancellation, local return rules, cookie flags, permitted and refused CSRF writes, and logout. Run the legacy localhost callback test with its local settings.
- [x] 3.3 Define and test the MFA-protected staff route policy for the admin root, login and nested paths. Verify denied access during admission outages, an admitted ordinary user's denial, successful admitted superuser operations and independent public and member journeys. Document staff recovery.
- [x] 3.4 Implement and document the four [request classes](design.md#4-bound-traffic-and-retain-safe-monitoring-signals). Verify finite settings, 429 before upstream work, independent budgets, recovery and normal login, save and share revalidation with deterministic fixtures. Confirm assets and probes stay outside these budgets and existing body and share protections pass.
- [x] 3.5 Remove the extra CloudFront signing key from staff challenges. Test same-origin request checks, private tester access, rate limits, membership, MFA and session isolation locally. Keep live verification in 5.4.

## 4. Security events and release checklist

After group 3, integrate gateway and backend events under `backend/config/`, `backend/tea/`, `deployment/` and `testing/deployment/`. Group 2 can continue independently. Serialize gateway and shared settings changes with their owners.

- [x] 4.1 Add sanitized events for staff denials, failed authentication including redirects, throttles and server errors. Test the complete local event path, including a synthetic share failure delivered once. Assert fixture bearer paths, codes, cookies, secrets and notes are absent from captured logs, traces and alerts.
- [x] 4.2 Deliver monitoring setup instructions and a release checklist keyed to build and configuration, with an owner, evidence and result per control. Exercise a complete sample and samples with stale, missing and failed checks. Verify only the complete passing sample is eligible for approval.

## 5. Combined verification and production verification

Requires groups 2–4. The integrator owns combined evidence. Production verification requires the actual ingress, staff access provider, registered OAuth applications and monitoring destination. Keep those checks pending until observed.

- [x] 5.1 Launch the candidate using the documented procedure against both fresh and restored disposable data. Verify admission order, private ports, positive and negative readiness, grants, normal writes, monitoring and rollback. Run the Django suite and OpenAPI validation in the isolated test stack.
- [x] 5.2 Verify local reload, legacy GitHub callback and mock-provider isolation. Reuse existing design-system components and inspect Pages/History/Guest and Pages/Review/Public in Storybook on desktop and phone in English and Ukrainian. Run `npm run verify:design` and the auth, draft, public review and admin journeys in the appropriate isolated environments. Record stories, outcomes and gaps per the [verification guide](../../../../frontend/verification/README.md). When the sign-in redesign is integrated, recheck both provider entry points through the proxy.
- [ ] 5.3 Run `python manage.py check --deploy` with release settings. Verify actual TLS, redirect, HSTS disposition, canonical host, cookie and CSRF behavior, internal readiness, and real login for each enabled provider, denial for each disabled provider, v2 discovery and CSRF-protected session DELETE on the production service with public access closed. Record sanitized proof and resolve any unaccounted warnings.
- [ ] 5.4 Verify staff MFA, Django authorization, private origins, v2 rate classes, proof and negotiation headers, retired v1 denial before redirects and sanitized alert delivery at the intended edge. Complete the candidate checklist with recovery evidence and record any blockers. Confirm public rollout stays blocked until all required checks pass and an operator approves.

## Verification record

See [local results and production blockers](verification.md) and the [production runbook](../../../../deployment/README.md). Live checks remain pending until the owner authorizes private access to the production candidate.
