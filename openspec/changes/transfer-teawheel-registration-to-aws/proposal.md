# Proposal

## Why

Tea Wheel can operate on Route 53 DNS, CloudFront and Migadu while Český hosting remains the registrar. Moving registration later lets the owner consolidate billing without delaying working mail or HTTPS.

## What Changes

- Keep teawheel.com locked and renewable at Český hosting until at least 27 February 2027 in Europe/Prague. Recheck eligibility, contact access, pricing, approval and the January service handoff before starting a transfer.
- Move the registration once to Route 53 Domains with the serving nameservers and registrant unchanged. Check renewal, expiry, recovery, privacy and transfer lock.
- Retire only approved obsolete services after final reconciliation and billing checks. Preserve the active zone, validation records, application and mail.

## Capabilities

### New Capabilities

- `domain-registration` governs the deferred registrar transfer, service continuity and retirement of obsolete services.

### Modified Capabilities

None. The separate `redirect-teawheel-apex-to-www` change owns web, DNS and mailbox migration.

## Impact

**Parallel implementation.** The offline eligibility tests and the read-only service inventory can run in separate worktrees. One coordinator controls registrar operations, confirmations, shared documentation and billing. Live execution depends on the verified January handoff. This proposal has no UI, API or application changes and does not authorize a purchase or cancellation.
