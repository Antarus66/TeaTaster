# Resume registration on or after 27 February 2027 in Prague

The 60-day anniversary of registration is 26 February at 14:12:04 UTC.
The owner's later boundary is 26 February at 23:00 UTC. Keep the current
registration locked and renewable until the operator is ready. A public
registry status alone cannot confirm the registrar lock. Never request the
transfer code during preparation.

1. Resume the private checkpoint under a single coordinator lock. Refresh
   main, deployment evidence and pending operations at both registrars.
   Compare the [registry](https://rdap.verisign.com/com/v1/domain/teawheel.com)
   with the registrar panel, [AWS transfer checks](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/domain-transfer-to-route-53.html)
   and [.com rules](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/com.html).
   Stop on stale data, changed registration, unexpected DS, new restrictions,
   contact change locks, recent transfers or unresolved operations.
2. Run `python3 -B eligibility.py < "$PRIVATE_SNAPSHOT"` here with a newly
   collected private JSON object. Use domain, registered and expires (ISO
   timestamps with UTC offset), assigned_ns (four names from the verified
   public Route 53 zone), serving_ns (parent delegation verified against all
   authorities and resolvers), operation and the boolean fields in
   [CHECKS](eligibility.py). The [tests](test_eligibility.py) show the format.
   Use operation "none" only after confirming no attempt remains outstanding.
   Verify registry restrictions apart from the planned registrar unlock,
   contact access, independent recovery, ownership, billing, renewal, stable
   NS and DS, both mailboxes, SES if active, both HTTPS families, redirect,
   www and current price including expiry extension. Require explicit authority.
   The script checks assertions only. It cannot verify freshness or authorize
   changes. Keep codes, contact data and credentials out of the snapshot.
3. After a pass, recheck all gates, unlock only within approval and verify
   actual transferability. Obtain the code privately. Journal "submitting"
   **before** one request with the exact serving nameservers. Save operation
   ID, UTC time, confirmation deadlines and next check privately. After any
   interruption, reconcile AWS history and current registrar state first.
   Pending or ambiguous outcomes block retry. On failure relock and check
   renewal, diagnose the cause and preserve the attempt history before
   recording a fresh decision. Never resubmit a completed transfer.
4. Verify AWS control, extended expiry, renewal payment, transfer lock,
   privacy, recovery, unchanged delegation and DS. Repeat all service checks.
   Preserve old services until authorized retirement and final reconciliation.
   A completed registrar transfer has no immediate rollback.
