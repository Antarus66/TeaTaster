# Tasks

## 1. Extend candidate checks

Start independently in testing/deployment and the evidence extension for deployment/release.py. Serialize the final edit with the deployment owner.

- [x] 1.1 Map each accepted requirement in coverage.md to a test, existing evidence source or justified conditional decision. Verify every rejected item remains excluded.
- [x] 1.2 Bind revision, configuration, policy, document digest, host, image identities and rollback target. Test rejection of unknown, stale, forged, incomplete or local-only live evidence.
- [x] 1.3 Keep harden-production-deployment and deploy-lightsail-neon evidence owners intact. Test that preparation, approval and publication remain distinct.

## 2. Security checks

After group 1 reserve security fixtures and the relevant deployment configuration. Coordinate provider, gateway and API edits with their owners.

- [x] 2.1 Verify HTTPS redirects, domain allowlist, environment isolation, trusted forwarding, HSTS disposition, secure cookies, CSRF, CSP and permitted assets. Test unsafe alternatives fail closed.
- [x] 2.2 Verify retired product 404 before redirect, v2 negotiation, ETags, CSRF, private caches, development reader denial, internal /api/v1/ready/, private origins, staff MFA and database least privilege. Exercise a denied action for each protected boundary.
- [x] 2.3 Check throttling, cross-account isolation, CSRF failures, sensitive log markers and safe public errors. Confirm no shared token or private record reaches diagnostics.
- [x] 2.4 Automate dependency vulnerability checks and secret detection with safe synthetic fixtures. Confirm clean and failing outcomes without adding dependency license checks.
- [x] 2.5 Verify separate security and availability alerts reach a restricted destination. Confirm there is no new application error monitoring service.

## 3. Recovery and rollback

Run after the retention recovery contract is available. Own verification only. Use existing infrastructure interfaces and disposable databases.

- [ ] 3.1 Verify automatic protected backups and storage permissions. Check expiry of current and historical copies without creating a rotation workflow.
- [x] 3.2 Test isolated restore to an empty target, missing erasure evidence, stale grants and restored sessions. Verify live records remain untouched.
- [x] 3.3 Demonstrate the safe rollback sequence and failure behavior with a compatible revision. Confirm release stays closed until revalidation and independent approval.

## 4. Combined integration

Use a clean integration revision containing the other eight changes. The coordinator owns these checks and serializes generated files.

- [x] 4.1 Run `openspec validate --all --strict` and `python3 testing/backend/verify.py`. Review migration order, access boundaries, compatibility, skips and any remaining exceptions.
- [x] 4.2 For intentional changes regenerate via `npm run api:generate` on the updated development gateway outside CI. From frontend run `npm run api:check`, `npm run api:test` and `NEXT_PUBLIC_API_VALIDATION=strict npm run api:verify` during implementation and again before completion. Check the v2 matrix in design.md including new terms and account variants, operational readiness and retired cases. Bind the signed-off report to this source and input digest. Reject stale schema pairs and missing results.
- [x] 4.3 Verify the shared prototype comparison and retention record from the account worker. Run `npm run verify:design`, `npm run verify:frontend` and `npm run verify:journeys`. Record all language, phone, desktop and accessibility checks.
- [x] 4.4 Test the complete free journey from guest draft through registration, history, sharing, export, erasure and recovery. Confirm zero payment or optional tracking activation.
- [x] 4.5 Run local release checks, including `python3 -B -m unittest discover -s testing/deployment -v`. Inspect diagnostics, conditional statuses and the launch decision for the same revision.

## 5. Live verification only

After group 4 an authorized operator grants testers access to the exact production candidate while public access stays closed. Local evidence cannot close this group.

For 5.1 and 5.2 use the [transfer review](../../../docs/privacy/transfers.md)
and [mail procedure](../../../docs/privacy/retention.md#correspondence).
Before processing real user data, check recipients, onward access, applicable
safeguards, provider permissions and actual deletion windows. Confirm mailbox
alerts and cleanup ownership. Review the final three translations against
the candidate. Preview 1.0.4 describes planned flows and cannot be promoted
unchanged. Retain the requirement for owner authorization before public access.

- [ ] 5.1 Verify real host, deployment warnings, TLS, origins, cookies, all providers, staff MFA, rate limits, CSP, security and availability alert delivery. Reference current hardening evidence for tasks 5.3 and 5.4.
- [ ] 5.2 Verify a protected backup, an isolated restore and an approved rollback target for this candidate. Confirm all conditional duties have a verified disposition.
- [ ] 5.3 Produce the candidate-specific decision with redacted evidence and explicit remaining blockers. Verify that even a successful check leaves public release subject to a fresh owner-authorized workflow.

## Isolated restore evidence

Task 3.2 passed against the account and verification-marker changes in
`8b8bafc`. Run `python3 -B testing/deployment/restore_privacy.py` from the
repository root. The test registered a synthetic guest with the Czech
terms, saved a draft, read history, shared a tasting and verified an
attachment after a fresh simulated provider exchange. It backed up the
database before an account deletion from another device, a grant withdrawal
and an automatic expiry. The dry run counted one. Repeated cleanup removed
one and zero.

The empty destination rejected an interrupted import and a second import.
A missing journal entry rolled back the attempted replay. Both successful
passes left one unaffected member, a private tasting, a purge receipt,
no grants and no sessions. The stale watermark was refused. The source
kept its original journal and surviving member session. Neither disposable
project started a public listener. The [follow-up register](follow-up.md)
lists the outstanding production checks and the separate rollback decision.
