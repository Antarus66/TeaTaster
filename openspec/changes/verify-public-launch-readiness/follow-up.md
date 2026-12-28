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

## Checks for the hosting integration

The parallel hosting branch records the approved name. Keep the public domain,
public address and monitored aliases unset until verified. The hosting owner
reported local checks at `394968f`. Repeat them on the combined revision.

- Review the six required public inputs. Require an explicit decision about
  business disclosure. Include the address, registration number and register
  together when applicable. Reject a partial set or an unresolved decision.
- Check independent setup receipts for provision and migration against the
  digest of the serving API. Confirm the effective database grants for each
  identity. Rehearse on an isolated project before scheduling the job.
- Map `TEA_JOB=retention` to the direct connection with `RUNTIME_PASSWORD` as
  its only application or database secret. Check `verify_runtime_access`, the
  independent removal store permissions, failure alerts, preview, sessions,
  delivery and two expiry runs. Do not start a timer in recovery.
- Fail the independent freshness check at exactly 26 hours. Verify encryption
  and read permissions on a real restored object. Check actual deletion by
  day 30 for each version, including noncurrent objects and snapshots. A
  configured lifecycle rule alone cannot prove the last copy disappeared.
- Check the independent watermark and replay on an isolated restore of the
  protected backup. After rollback, derive a fresh candidate fingerprint and
  reject earlier evidence and approval. Recheck the closed gate before traffic.

The local account route works during a mandatory terms update. Confirm the
privacy mailbox can receive and answer requests before closing account 4.2.
Review the selected production notice digest and effective translations
again after replacing the preview values.

## Storybook decision recorded

Keep Launch A · One page available for upcoming changes. No removal is pending.

The original cleanup task predates the rule in `c107b2b` to keep all 28
live prototype IDs. The selected Launch study is now required by the
continuity inventory. The permanent screens and comparison checks are in
place. The [file review](../archive/2026-12-28-implement-account-data-management/tasks.md#prototype-ownership)
identifies the three retained files. Account 5.6, legal 4.4, acceptance 4.5
and readiness 4.3 share this one decision. It does not expose a production
route or include the prototype in the application.
