# Tasks

## 1. Prepare without changing registration

- [x] 1.1 Preserve the offline eligibility tool, runbook and tests. Verify the Prague date boundary, locks, pending and failed attempts, duplicate prevention and delegation mismatch.
- [x] 1.2 Confirm the private 27 February 2027 Prague checkpoint points to this change. Preserve the existing registrar, lock, billing and renewal until authorized execution. Do not fetch a code during preparation.

## 2. Recheck on or after 27 February 2027 in Europe/Prague

Run 2.1 and 2.2 independently. One coordinator reviews both results before any provider write.

- [ ] 2.1 Refresh main, reconcile pending operations, verify registry dates, contact locks, ownership, independent recovery, active renewal, AWS eligibility, current fees, extension and authorization.
- [ ] 2.2 Verify the January archive and live service health. Compare the four assigned and serving nameservers, DS, certificate validation, HTTP and HTTPS on both families, canonical www, callbacks, both mailboxes and active SES signing.

## 3. Transfer and verify

- [ ] 3.1 If eligible and authorized, unlock, obtain the transfer code privately and submit once with the exact serving nameservers. Record the operation and monitor confirmations. Reconcile uncertain outcomes before any retry. Restore lock and renewal on failure.
- [ ] 3.2 Verify AWS control, expiry extension, renewal billing, privacy, lock, recovery, NS and DS. Repeat 2.2 and verify backup recovery, late deliveries, forwarding, retention and remaining dependencies.
- [ ] 3.3 Retire only approved obsolete services. Verify billing and the final service list. Update the runbook and private evidence without publishing secrets.
- [ ] 3.4 Run registration tests, strict change and full OpenSpec validation and whitespace checks. Sync the domain-registration spec and archive only after verification. Require green checks and approvals before merge.
