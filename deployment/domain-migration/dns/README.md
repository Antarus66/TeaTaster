# Review one DNS phase offline

Use a **separate full plan per zone and phase**. Save private files outside Git
with restricted permissions. The output contains record data. Nothing here
calls a provider, changes records or grants approval.

```sh
python3 -B -m unittest discover -s deployment/domain-migration/dns
python3 -B deployment/domain-migration/dns/plan.py "$PLAN" "$FRESH_SNAPSHOT"
python3 -B deployment/domain-migration/dns/plan.py "$PLAN" "$FRESH_SNAPSHOT" --rollback
```

Both inputs share this synthetic JSON envelope. Replace the sample row with
all actual record sets. For the snapshot replace each row with its name,
type, optional identifier and observed payload fields at the same level.

```json
{
  "version": 1, "zone": "teawheel.com.", "zone_id": "ZEXAMPLE", "ds": [],
  "records": [
    {
      "name": "teawheel.com.", "type": "TXT", "identifier": "",
      "writer": "mail", "purpose": "preserve SPF and verification",
      "before": {"ttl": 300, "values": [["v=spf1 ", "-all"], "verification"]},
      "after": {"ttl": 300, "values": ["v=spf1 -all", "verification"]}
    }
  ]
}
```

- Obtain the complete panel inventory or paginated provider export. Verify the
  account, public zone ID, assigned nameservers and pending operations separately.
  Use the actual provider identifier in each snapshot. Record parent DS as a
  list after a successful lookup. Stop for lookup errors or a signed parent
  delegation. Check DNSKEY and preserve child DS and NS, wildcards, CAA, SES,
  all ACM records and service discovery. Exclude only generated apex NS and SOA.
  Verify their values and TTLs independently, including negative caching.
- Use absolute names and consistent provider-neutral presentation. Supply
  decoded TXT strings, nesting only segments of a single value. Keep distinct
  values separate. Non-TXT strings compare exactly except NS and CNAME case.
  A or AAAA aliases use `{"alias":{"name":"edge.example.","zone_id":"ZEDGE","evaluate_target_health":false}}`
  in place of TTL and values. Compare actual alias metadata in the control
  plane and separately probe resolved answers. Preserve routed identifiers
  unchanged and compare their provider-specific policies independently.
- Include unchanged records with equal before and after. Use null for absence,
  including missing target records to stage. Check the intended target against
  the full post-mail source, all expected signer and validation names and the
  SES owner's handoff. The tool checks minimum MX, SPF, www and ACM presence.
  It cannot infer selectors or records omitted from both files.
- On any error stop. A JSON list reports outstanding differences only, in plan
  order. Review as one phase, including ordering and atomic replacements. Never
  run these rows as individual provider commands. Before a write re-read both
  sides, confirm ownership of any interrupted change and check active signers.
  After convergence expect `[]` and independently query every authority.
  Keep both zones consistent during delegation propagation.
- To recover, refresh the snapshot and inspect the reverse differences for
  the affected phase only. Never restore an incomplete staging zone while
  serving traffic. Confirm old signing is valid before reverting MX. Restore
  only web A and AAAA for a web failure. A delegation rollback requires a
  separately verified former NS set and two live zones. Retest DNS, www,
  mail and certificate validation after recovery.
