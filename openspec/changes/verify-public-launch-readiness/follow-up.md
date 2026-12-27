# Follow-up after the production plan

This list records what the local implementation cannot establish. Revisit it
when the parallel production work is available. Keep the public release closed
until the named checks have passed for one candidate and the operator has
approved that candidate separately.

Use the actual production settings in the protected environment. Keep private
addresses, raw receipts, secrets, tokens and provider screenshots out of Git.
In this record use only status, date, revision and a redacted evidence reference.

| Pending item | Review after the parallel work lands | Related tasks |
| --- | --- | --- |
| Public operator profile | Check the domain, controller name, approved public address and applicable register wording against the operator's approved record. Verify that both contact channels work. Replace the preview profile through the configured source. Reject placeholder or unapproved data in public output. | Legal 1.2 |
| Published notices | Compare actual providers, regions, transfers, safeguards, logs, storage and removal periods with the processing inventory. Review all four documents in English, Ukrainian and Czech. Approve an immutable version, verify its digest in the UI and API and keep historical receipts readable. | Legal 1.3, acceptance 3.4 |
| Source and service rights | Use the [distribution inventory](../../../THIRD_PARTY_NOTICES.md) to review the repository, generated browser code, fonts, catalog and artwork, static files and final binaries on the target architecture. Record permissions or exclude or replace each unresolved item. Review commercial compatibility again before monetization. | Source 3.1 |
| Conditional public reporting | Record a qualified determination based on the actual service and public sharing model. If required, implement and test the minimum reporting and decision flow. Otherwise retain the reason for omission. An unresolved assessment keeps this check open. | Sharing 3.1–3.2 |
| Provider configuration | Check the real domain and callbacks, allowed origins, scopes, consent screens and links to the notices and deletion instructions in each provider console. Exercise new and returning users, denial, logout, renewed verification and deletion with each provider. Verify the provider-specific deletion mechanism. | Authentication 3.4, readiness 5.1 |
| Retention and protected backups | Verify the UTC schedule, job permissions and failure alerts on the selected host. Confirm session and trash cleanup, 30-day regular logs, 90-day security events and 30-day expiry of all backup copies, versions and snapshots. Verify automatic encryption, restricted access and access to restore keys. Recheck that the removal journal outlives every copy that needs it. | Retention 2.4–2.5, readiness 3.1 and 5.2 |
| Restore and rollback | In an empty, private target restore an older protected backup. Independently confirm the removal watermark, refuse an incomplete journal and invalidate restored sessions. Verify erasures, stale grants and retry records. Rehearse the approved compatible rollback image, then repeat validation before any traffic. | Readiness 3.2–3.3 and 5.2 |
| Real host checks | Check host allowlists, TLS, redirects, forwarding, cookies, CSRF, private origins, CSP enforcement, HSTS disposition, database permissions, staff MFA and rate limits. Trigger distinct security and availability events and verify receipt at a restricted destination. | Hardening 5.3–5.4, readiness 5.1 |
| Candidate decision | Rebuild evidence after any source, configuration, policy, document, host, image or rollback change. Bind the real strict API report to this source and generated input. Verify all conditional decisions and the protected evidence set. Record any remaining blockers. Keep publication a separate operator action. | Readiness 4.1–4.5 and 5.3 |

## Local evidence to reuse

- [Scope and exclusions](coverage.md) and [ownership](parallel-plan.md)
- [Local launch checks and protected evidence format](../../../testing/deployment/LAUNCH.md)
- [Fixed retention rules](../../../docs/privacy/retention.md) and [restore procedure](../../../docs/privacy/recovery.md)

The local mock provider, preview notices and synthetic recovery database are
useful regression fixtures. They cannot establish production facts. Keep paid
features, advertising, optional tracking and new data uses disabled during this review.
