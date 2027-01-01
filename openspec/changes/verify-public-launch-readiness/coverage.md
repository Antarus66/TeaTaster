# Launch scope by original checklist ID

This matrix preserves the owner's decisions. **Include** covers all accepted required and recommended items. **Verify** means test the existing behavior and correct gaps. **Conditional** means evaluate the stated trigger and implement only when it applies. **Declined** creates no implementation task.

Each link points to the responsible change. The number after the change name is its primary task. Related tests and integration checks remain in that change.

- Use the approved proprietary terms. Keep commercial and public non-commercial product reuse reserved.
- Use three languages for legal text and launch features. Keep the existing internal Ukrainian locale key.
- Use fixed durations. The owner explicitly retained automated trash expiry. Backup expiry remains independent from the declined rotation feature.
- Item 8.14 requires an affirmative legal finding before any reporting feature. Item 8.15 remains approved.
- Under section 12 only 12.1 and 12.3 were explicitly labeled required. Exclude every other documentation deliverable. This decision does not waive any applicable statutory recordkeeping duty. Review that question separately before release.
- The owner authorized proposals. This matrix gives no authority to deploy, spend or start implementation.

## 1. Application configuration

ID | Scope | Decision | Primary task
--- | --- | --- | ---
1.1 | Public application name | Include | [centralize-application-identity · 1.2](../archive/2026-12-27-centralize-application-identity/tasks.md)
1.2 | Canonical domain | Include | [centralize-application-identity · 1.2](../archive/2026-12-27-centralize-application-identity/tasks.md)
1.3 | Support and privacy addresses | Include | [centralize-application-identity · 1.2](../archive/2026-12-27-centralize-application-identity/tasks.md)
1.4 | Independent operator identity | Include | [centralize-application-identity · 1.2](../archive/2026-12-27-centralize-application-identity/tasks.md)
1.5 | Remove active display literals | Include | [centralize-application-identity · 2.1](../archive/2026-12-27-centralize-application-identity/tasks.md)
1.6 | Resolve new document placeholders once | Include | [centralize-application-identity · 2.2](../archive/2026-12-27-centralize-application-identity/tasks.md)

## 2. Source code protection

ID | Scope | Decision | Primary task
--- | --- | --- | ---
2.1 | Proprietary notice | Include | [protect-proprietary-source-code · 2.1](../archive/2027-01-01-protect-proprietary-source-code/tasks.md)
2.2 | Portfolio README | Include | [protect-proprietary-source-code · 2.2](../archive/2027-01-01-protect-proprietary-source-code/tasks.md)
2.3 | Website copyright footer | Include | [publish-legal-information · 3.3](../archive/2026-12-28-publish-legal-information/tasks.md)
2.4 | IP terms | Include | [publish-legal-information · 1.4](../archive/2026-12-28-publish-legal-information/tasks.md)
2.5 | Upstream notices | Conditional | [protect-proprietary-source-code · 2.3](../archive/2027-01-01-protect-proprietary-source-code/tasks.md)
2.6 | Ownership and license review | Include | [protect-proprietary-source-code · 1.2](../archive/2027-01-01-protect-proprietary-source-code/tasks.md)
2.7 | Commercial compatibility deferred until monetization | Include | [protect-proprietary-source-code · 1.2](../archive/2027-01-01-protect-proprietary-source-code/tasks.md)
2.8 | Automated license checks in CI | Declined | —
2.9 | External contribution and ownership policy | Declined | —

## 3. Legal pages

ID | Scope | Decision | Primary task
--- | --- | --- | ---
3.1 | Operator and contact | Include | [publish-legal-information · 1.2](../archive/2026-12-28-publish-legal-information/tasks.md)
3.2 | Czech business details | Conditional | [publish-legal-information · 1.2](../archive/2026-12-28-publish-legal-information/tasks.md)
3.3 | Privacy notice | Include | [publish-legal-information · 1.3](../archive/2026-12-28-publish-legal-information/tasks.md)
3.4 | Terms | Include | [publish-legal-information · 1.4](../archive/2026-12-28-publish-legal-information/tasks.md)
3.5 | Storage disclosure | Include | [publish-legal-information · 2.1](../archive/2026-12-28-publish-legal-information/tasks.md)
3.6 | Cookies page | Include | [publish-legal-information · 1.1](../archive/2026-12-28-publish-legal-information/tasks.md)
3.7 | Guest access | Include | [publish-legal-information · 3.1](../archive/2026-12-28-publish-legal-information/tasks.md)
3.8 | Navigation links | Include | [publish-legal-information · 3.2](../archive/2026-12-28-publish-legal-information/tasks.md)
3.9 | Pre-authentication information | Include | [publish-legal-information · 3.2](../archive/2026-12-28-publish-legal-information/tasks.md)
3.10 | Public result links | Include | [publish-legal-information · 3.2](../archive/2026-12-28-publish-legal-information/tasks.md)
3.11 | English, Ukrainian and Czech | Include | [publish-legal-information · 1.1](../archive/2026-12-28-publish-legal-information/tasks.md)
3.12 | Document releases and dates | Include | [publish-legal-information · 1.5](../archive/2026-12-28-publish-legal-information/tasks.md)

## 4. Acceptance and consent

ID | Scope | Decision | Primary task
--- | --- | --- | ---
4.1 | Registration checkbox | Include | [implement-legal-document-acceptance · 3.1](../archive/2026-12-28-implement-legal-document-acceptance/tasks.md)
4.2 | Pre-login privacy information | Include | [publish-legal-information · 3.2](../archive/2026-12-28-publish-legal-information/tasks.md)
4.3 | Exact accepted version | Include | [implement-legal-document-acceptance · 1.1](../archive/2026-12-28-implement-legal-document-acceptance/tasks.md)
4.4 | UTC acceptance time | Include | [implement-legal-document-acceptance · 1.1](../archive/2026-12-28-implement-legal-document-acceptance/tasks.md)
4.5 | Document language | Include | [implement-legal-document-acceptance · 1.1](../archive/2026-12-28-implement-legal-document-acceptance/tasks.md)
4.6 | Past versions | Include | [publish-legal-information · 1.5](../archive/2026-12-28-publish-legal-information/tasks.md)
4.7 | Material change notice | Conditional | [implement-legal-document-acceptance · 2.3](../archive/2026-12-28-implement-legal-document-acceptance/tasks.md)
4.8 | New acceptance when required | Include | [implement-legal-document-acceptance · 2.3](../archive/2026-12-28-implement-legal-document-acceptance/tasks.md)
4.9 | Independent optional purposes | Include | [implement-legal-document-acceptance · 1.4](../archive/2026-12-28-implement-legal-document-acceptance/tasks.md)

## 5. Cookies and browser storage

ID | Scope | Decision | Primary task
--- | --- | --- | ---
5.1 | Cookie and key inventory | Include | [publish-legal-information · 2.1](../archive/2026-12-28-publish-legal-information/tasks.md)
5.2 | Purpose and lifetime | Include | [publish-legal-information · 2.1](../archive/2026-12-28-publish-legal-information/tasks.md)
5.3 | Necessity assessment | Include | [publish-legal-information · 2.1](../archive/2026-12-28-publish-legal-information/tasks.md)
5.4 | Remove unnecessary storage | Include | [publish-legal-information · 2.2](../archive/2026-12-28-publish-legal-information/tasks.md)
5.5 | Consent mechanism | Conditional | [publish-legal-information · 2.2](../archive/2026-12-28-publish-legal-information/tasks.md)
5.6 | Prior blocking | Conditional | [publish-legal-information · 2.2](../archive/2026-12-28-publish-legal-information/tasks.md)
5.7 | Refusal and withdrawal | Conditional | [publish-legal-information · 2.2](../archive/2026-12-28-publish-legal-information/tasks.md)
5.8 | Manual draft removal | Verify | [publish-legal-information · 2.3](../archive/2026-12-28-publish-legal-information/tasks.md)
5.9 | Draft expiry | Verify | [publish-legal-information · 2.3](../archive/2026-12-28-publish-legal-information/tasks.md)
5.10 | Logout cleanup | Verify | [publish-legal-information · 2.3](../archive/2026-12-28-publish-legal-information/tasks.md)
5.11 | Shared device guidance | Include | [publish-legal-information · 1.3](../archive/2026-12-28-publish-legal-information/tasks.md)

## 6. Account and data rights

ID | Scope | Decision | Primary task
--- | --- | --- | ---
6.1 | Account destination and settings | Include | [implement-account-data-management · 1.3](../archive/2026-12-28-implement-account-data-management/tasks.md)
6.2 | Visible stored details | Include | [implement-account-data-management · 4.1](../archive/2026-12-28-implement-account-data-management/tasks.md)
6.3 | Access requests | Include | [implement-account-data-management · 4.2](../archive/2026-12-28-implement-account-data-management/tasks.md)
6.4 | Correction requests | Include | [implement-account-data-management · 4.2](../archive/2026-12-28-implement-account-data-management/tasks.md)
6.5 | Portability requests | Include | [implement-account-data-management · 4.2](../archive/2026-12-28-implement-account-data-management/tasks.md)
6.6 | Erasure requests | Include | [implement-account-data-management · 4.2](../archive/2026-12-28-implement-account-data-management/tasks.md)
6.7 | Restriction and objection | Include | [implement-account-data-management · 4.2](../archive/2026-12-28-implement-account-data-management/tasks.md)
6.8 | Self-service JSON export | Include | [implement-account-data-management · 2.2](../archive/2026-12-28-implement-account-data-management/tasks.md)
6.9 | Self-service account deletion | Include | [implement-account-data-management · 3.1](../archive/2026-12-28-implement-account-data-management/tasks.md)
6.10 | Explicit confirmation | Include | [implement-account-data-management · 4.4](../archive/2026-12-28-implement-account-data-management/tasks.md)
6.11 | Verified identity | Include | [implement-account-data-management · 3.1](../archive/2026-12-28-implement-account-data-management/tasks.md)
6.12 | End every session | Include | [implement-account-data-management · 3.3](../archive/2026-12-28-implement-account-data-management/tasks.md)
6.13 | Revoke account links | Include | [implement-account-data-management · 3.3](../archive/2026-12-28-implement-account-data-management/tasks.md)

## 7. Retention

ID | Scope | Decision | Primary task
--- | --- | --- | ---
7.1 | Retention rules | Include | [implement-data-retention · 1.1](../archive/2026-12-27-implement-data-retention/tasks.md)
7.2 | Enforcement | Include | [implement-data-retention · 1.2](../archive/2026-12-27-implement-data-retention/tasks.md)
7.3 | Configurable periods | Declined | —
7.4 | Session cleanup | Include | [implement-data-retention · 2.4](../archive/2026-12-27-implement-data-retention/tasks.md)
7.5 | Automatic trash expiry explicitly approved | Include | [implement-data-retention · 2.1](../archive/2026-12-27-implement-data-retention/tasks.md)
7.6 | Log expiry when present | Conditional | [implement-data-retention · 2.5](../archive/2026-12-27-implement-data-retention/tasks.md)
7.7 | Backup expiry | Include | [implement-data-retention · 2.5](../archive/2026-12-27-implement-data-retention/tasks.md)
7.8 | Restore reconciliation | Include | [implement-data-retention · 3.3](../archive/2026-12-27-implement-data-retention/tasks.md)
7.9 | Automated retention tests | Include | [implement-data-retention · 2.2](../archive/2026-12-27-implement-data-retention/tasks.md)

## 8. Sharing

ID | Scope | Decision | Primary task
--- | --- | --- | ---
8.1 | Private default | Verify | [complete-sharing-privacy · 1.1](../archive/2026-12-28-complete-sharing-privacy/tasks.md)
8.2 | Explicit issue | Verify | [complete-sharing-privacy · 1.1](../archive/2026-12-28-complete-sharing-privacy/tasks.md)
8.3 | Owner revocation | Verify | [complete-sharing-privacy · 1.1](../archive/2026-12-28-complete-sharing-privacy/tasks.md)
8.4 | Hidden notes | Verify | [complete-sharing-privacy · 1.1](../archive/2026-12-28-complete-sharing-privacy/tasks.md)
8.5 | Trash invalidation | Verify | [complete-sharing-privacy · 1.1](../archive/2026-12-28-complete-sharing-privacy/tasks.md)
8.6 | No reactivation on restore | Verify | [complete-sharing-privacy · 1.1](../archive/2026-12-28-complete-sharing-privacy/tasks.md)
8.7 | Unpredictable tokens | Include | [complete-sharing-privacy · 1.2](../archive/2026-12-28-complete-sharing-privacy/tasks.md)
8.8 | Public projection | Include | [complete-sharing-privacy · 1.2](../archive/2026-12-28-complete-sharing-privacy/tasks.md)
8.9 | No indexing | Include | [complete-sharing-privacy · 1.3](../archive/2026-12-28-complete-sharing-privacy/tasks.md)
8.10 | Log redaction | Include | [complete-sharing-privacy · 1.4](../archive/2026-12-28-complete-sharing-privacy/tasks.md)
8.11 | No cache | Verify | [complete-sharing-privacy · 1.3](../archive/2026-12-28-complete-sharing-privacy/tasks.md)
8.12 | Referrer suppression | Verify | [complete-sharing-privacy · 1.3](../archive/2026-12-28-complete-sharing-privacy/tasks.md)
8.13 | Consequences of sharing | Include | [complete-sharing-privacy · 2.3](../archive/2026-12-28-complete-sharing-privacy/tasks.md)
8.14 | Report illegal content only if legally required | Conditional | [complete-sharing-privacy · 3.2](../archive/2026-12-28-complete-sharing-privacy/tasks.md)
8.15 | Administrator withdrawal | Include | [complete-sharing-privacy · 2.1](../archive/2026-12-28-complete-sharing-privacy/tasks.md)

## 9. Authentication

ID | Scope | Decision | Primary task
--- | --- | --- | ---
9.1 | Production callbacks | Include | [complete-production-authentication · 1.1](../complete-production-authentication/tasks.md)
9.2 | Environment separation | Include | [complete-production-authentication · 1.2](../complete-production-authentication/tasks.md)
9.3 | Minimum permissions | Include | [complete-production-authentication · 1.3](../complete-production-authentication/tasks.md)
9.4 | Minimum profile data | Include | [complete-production-authentication · 1.3](../complete-production-authentication/tasks.md)
9.5 | Provider privacy and terms URLs | Conditional | [complete-production-authentication · 2.2](../complete-production-authentication/tasks.md)
9.6 | Facebook deletion instructions | Conditional | [complete-production-authentication · 2.2](../complete-production-authentication/tasks.md)
9.7 | Provider callback when mandatory | Conditional | [complete-production-authentication · 2.3](../complete-production-authentication/tasks.md)
9.8 | Remove unused tokens | Include | [complete-production-authentication · 1.3](../complete-production-authentication/tasks.md)
9.9 | Registration, sign-in and logout | Include | [complete-production-authentication · 3.1](../complete-production-authentication/tasks.md)
9.10 | Deletion for each provider | Include | [complete-production-authentication · 3.1](../complete-production-authentication/tasks.md)

## 10. Production security

ID | Scope | Decision | Primary task
--- | --- | --- | ---
10.1 | HTTPS | Include | [verify-public-launch-readiness · 2.1](../verify-public-launch-readiness/tasks.md)
10.2 | Secure cookies | Include | [verify-public-launch-readiness · 2.1](../verify-public-launch-readiness/tasks.md)
10.3 | CSRF | Include | [verify-public-launch-readiness · 2.1](../verify-public-launch-readiness/tasks.md)
10.4 | CSP enforcement | Include | [verify-public-launch-readiness · 2.1](../verify-public-launch-readiness/tasks.md)
10.5 | Debug off | Include | [verify-public-launch-readiness · 2.2](../verify-public-launch-readiness/tasks.md)
10.6 | Private API docs | Include | [verify-public-launch-readiness · 2.2](../verify-public-launch-readiness/tasks.md)
10.7 | Admin protection | Include | [verify-public-launch-readiness · 2.2](../verify-public-launch-readiness/tasks.md)
10.8 | Staff MFA | Include | [verify-public-launch-readiness · 2.2](../verify-public-launch-readiness/tasks.md)
10.9 | Throttling | Include | [verify-public-launch-readiness · 2.3](../verify-public-launch-readiness/tasks.md)
10.10 | Database least privilege | Include | [verify-public-launch-readiness · 2.2](../verify-public-launch-readiness/tasks.md)
10.11 | Secret protection | Include | [verify-public-launch-readiness · 2.4](../verify-public-launch-readiness/tasks.md)
10.12 | Redacted logs | Include | [verify-public-launch-readiness · 2.3](../verify-public-launch-readiness/tasks.md)
10.13 | Safe errors | Include | [verify-public-launch-readiness · 2.3](../verify-public-launch-readiness/tasks.md)
10.14 | Private resource isolation | Include | [verify-public-launch-readiness · 2.3](../verify-public-launch-readiness/tasks.md)
10.15 | Vulnerability checks | Include | [verify-public-launch-readiness · 2.4](../verify-public-launch-readiness/tasks.md)
10.16 | Secret detection | Include | [verify-public-launch-readiness · 2.4](../verify-public-launch-readiness/tasks.md)
10.17 | Security regressions | Include | [verify-public-launch-readiness · 4.5](../verify-public-launch-readiness/tasks.md)

## 11. Deployment

ID | Scope | Decision | Primary task
--- | --- | --- | ---
11.1 | Domain and trusted hosts | Include | [verify-public-launch-readiness · 2.1](../verify-public-launch-readiness/tasks.md)
11.2 | Environment values | Include | [verify-public-launch-readiness · 2.1](../verify-public-launch-readiness/tasks.md)
11.3 | Automated backups | Include | [verify-public-launch-readiness · 3.1](../verify-public-launch-readiness/tasks.md)
11.4 | Storage protection | Include | [verify-public-launch-readiness · 3.1](../verify-public-launch-readiness/tasks.md)
11.5 | Restore drill | Include | [verify-public-launch-readiness · 3.2](../verify-public-launch-readiness/tasks.md)
11.6 | Automated backup rotation | Declined | —
11.7 | Health checks | Verify | [verify-public-launch-readiness · 2.2](../verify-public-launch-readiness/tasks.md)
11.8 | Application error monitoring | Declined | —
11.9 | Security and availability alerts | Include | [verify-public-launch-readiness · 2.5](../verify-public-launch-readiness/tasks.md)
11.10 | Rollback | Include | [verify-public-launch-readiness · 3.3](../verify-public-launch-readiness/tasks.md)
11.11 | Readiness automation | Verify | [verify-public-launch-readiness · 1.2](../verify-public-launch-readiness/tasks.md)
11.12 | Intended infrastructure | Include | [verify-public-launch-readiness · 5.1](../verify-public-launch-readiness/tasks.md)

## 12. Internal documentation

ID | Scope | Decision | Primary task
--- | --- | --- | ---
12.1 | Data inventory | Include | [implement-data-retention · 1.1](../archive/2026-12-27-implement-data-retention/tasks.md)
12.2 | Separate processing register artifact | Declined | —
12.3 | Retention documentation | Include | [implement-data-retention · 1.1](../archive/2026-12-27-implement-data-retention/tasks.md)
12.4 | Request procedure | Declined | —
12.5 | Deletion procedure | Declined | —
12.6 | Backup procedure document | Declined | —
12.7 | Incident procedure | Declined | —
12.8 | Breach register template | Declined | —
12.9 | Processor document | Declined | —
12.10 | Standalone launch checklist | Declined | —

## 13. Future monetization

ID | Scope | Decision | Primary task
--- | --- | --- | ---
13.1 | Currently free | Include | [publish-legal-information · 1.4](../archive/2026-12-28-publish-legal-information/tasks.md)
13.2 | Possible future paid features | Include | [publish-legal-information · 1.4](../archive/2026-12-28-publish-legal-information/tasks.md)
13.3 | Separate paid authorization | Include | [publish-legal-information · 1.4](../archive/2026-12-28-publish-legal-information/tasks.md)
13.4 | Versioned documents | Include | [publish-legal-information · 1.5](../archive/2026-12-28-publish-legal-information/tasks.md)
13.5 | Independent optional categories | Include | [implement-legal-document-acceptance · 1.4](../archive/2026-12-28-implement-legal-document-acceptance/tasks.md)
13.6 | Continued data rights | Include | [implement-legal-document-acceptance · 2.2](../archive/2026-12-28-implement-legal-document-acceptance/tasks.md)
13.7 | Third-party restrictions documented for future monetization | Include | [protect-proprietary-source-code · 1.2](../archive/2027-01-01-protect-proprietary-source-code/tasks.md)

## 14. Verification

ID | Scope | Decision | Primary task
--- | --- | --- | ---
14.1 | Backend privacy operations | Include | [implement-account-data-management · 5.1](../archive/2026-12-28-implement-account-data-management/tasks.md)
14.2 | Cross-account denial | Include | [verify-public-launch-readiness · 2.3](../verify-public-launch-readiness/tasks.md)
14.3 | Acceptance and revisions | Include | [implement-legal-document-acceptance · 1.2](../archive/2026-12-28-implement-legal-document-acceptance/tasks.md)
14.4 | Retention and deletion | Include | [implement-data-retention · 4.2](../archive/2026-12-27-implement-data-retention/tasks.md)
14.5 | Sharing regressions | Verify | [complete-sharing-privacy · 1.1](../archive/2026-12-28-complete-sharing-privacy/tasks.md)
14.6 | OpenAPI contracts | Include | [implement-legal-document-acceptance · 1.3](../archive/2026-12-28-implement-legal-document-acceptance/tasks.md)
14.7 | Generated types and validators | Include | [verify-public-launch-readiness · 4.2](../verify-public-launch-readiness/tasks.md)
14.8 | Strict real requests per feature | Include | [verify-public-launch-readiness · 4.2](../verify-public-launch-readiness/tasks.md)
14.9 | Shared control reuse | Include | [implement-account-data-management · 1.1](../archive/2026-12-28-implement-account-data-management/tasks.md)
14.10 | Permanent Storybook examples | Include | [verify-public-launch-readiness · 4.3](../verify-public-launch-readiness/tasks.md)
14.11 | English, Ukrainian and Czech | Include | [verify-public-launch-readiness · 4.3](../verify-public-launch-readiness/tasks.md)
14.12 | Desktop and phone | Include | [verify-public-launch-readiness · 4.3](../verify-public-launch-readiness/tasks.md)
14.13 | Browser journeys | Include | [verify-public-launch-readiness · 4.4](../verify-public-launch-readiness/tasks.md)
14.14 | Release and recovery checks | Include | [verify-public-launch-readiness · 5.2](../verify-public-launch-readiness/tasks.md)
