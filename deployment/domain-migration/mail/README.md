# Human mailbox migration packet

This packet is an offline preparation aid. It does not authorize or perform provider operations. The coordinator supplies the [public address plan](../../domain-plan.json), a private provider inventory, the SES sender contract and redacted usage before a real plan can be qualified or a record delta issued. Do not copy mailbox contents, credentials or provider exports into Git.

## Qualify the mailbox service

Compare the two separate human inboxes and their aliases, clients, access recovery, privacy terms, data location, retention and monitoring against the provider's current offer. The design identifies Migadu Micro as a candidate at USD 19/year with shared 5 GB storage, 200 incoming and 20 outgoing messages per day. These are planning estimates, not a current quote. Measure combined peak traffic, stored volume, migration bursts, synthetic tests and growth. Include taxes, account charges and temporary overlap. Reject the tier if any capacity, privacy, security or support requirement cannot be established. Compare the next suitable tier or another provider if it fails. Record current quotes and evidence in the private checkpoint. SES remains the separate application sender.

## Prepare clients and data

Inventory each inbox, aliases, folders, flags, filters, forwarding, clients and recovery access privately. Confirm secure independent recovery that does not depend on the migrating domain. Review processing terms before copying. Stage separate accounts with catch-all off and TLS for IMAP and SMTP. Record provider-provided server names, ports and authentication requirements in the private checkpoint. For Migadu verify [client settings](https://www.migadu.com/support/) in the mailbox console. Use the complete mailbox address with imap.migadu.com on 993 and smtp.migadu.com on 465, both with implicit TLS. Configure each authorized client separately and test authenticated sending and reading without copying secrets to this repository.

For confirmed empty folders, record the observed zero count and recheck after the cutover. For populated folders, create and verify an encrypted recoverable backup, then use an approved restartable IMAP copy over TLS. Preserve folder names, flags, sent dates and attachments. Use a provider-supported or verified deduplication method that preserves intentionally repeated messages. Compare source and destination inventories by folder and stable identity, counts, dates, flags and attachment metadata privately. Resolve discrepancies before switching. On interruption inspect the last checkpoint and both stores before resuming. Never assume a partial import completed.

## Prepare DNS delta

Build the delta from the private provider inventory and actual provider-issued values. For each changed RRset include the zone, fully qualified owner, type, routing identifier, TTL, normalized before and after values, purpose and writer. Preserve multipart TXT boundaries. Treat the full MX set as one replacement, without mixing old and new providers. Preserve unrelated records, the www route, application SES identity and its validation and signing records. Maintain one root SPF policy that covers all active senders within lookup limits. Keep old and new DKIM selectors valid in parallel while either provider sends. Do not stop old provider key rotation during overlap. Verify DMARC alignment against actual authenticated messages. The DNS coordinator checks collisions and exact before-state, submits changes and verifies authoritative answers.

## Cutover and rollback

Before switching, verify destination access and provider-issued ownership and signing records on the current authority. Send synthetic test messages to controlled destinations under existing authorization. After MX replacement, verify external inbound, authenticated replies and reply-back for each inbox, raw SPF, DKIM and DMARC results, sender alignment and absence of unexpected forwarding. Monitor both destinations through cache expiry and sender retries, then repeat reconciliation for late incoming and sent messages, including inboxes initially empty.

On failure restore only the saved MX and associated mail settings on the current authority. Confirm the old signer still has its working private key and corresponding published selector before using it. Reconcile both stores and repeat delivery and signing tests. Keep backups and old services until late mail and dependent senders have been reconciled. A stale public DNS key alone cannot restore a retired signer.

## Offline rehearsal cases

Use synthetic identifiers and data only. The coordinator records results without copying private records into Git.

| Case | Expected decision |
| --- | --- |
| Both inboxes confirmed empty | Record zero counts, skip copy, and recheck late arrivals after MX switch. |
| Populated folder with sent mail and attachments | Backup, copy, then compare folder, identity, dates, flags and attachment metadata before switching. |
| Interrupted import | Inspect checkpoint and both stores, resume idempotently and reconcile. Do not declare completion from the last attempted batch. |
| Duplicate or delayed delivery | Preserve legitimate duplicates, avoid reimporting the same item, and reconcile both stores after the old TTL and sender retry window. |
| Signing overlap | Both active selector keys resolve, one SPF policy authorizes active senders, and authenticated messages align with DMARC. Keep SES records unchanged. |
| Failure after MX change | Restore the saved MX set and working signer, reconcile both stores, then repeat delivery and authentication checks. |
| Usage or supplier evidence absent | Keep provider selection and all live operations blocked. Do not treat the pricing estimate as qualification. |

## Reconcile a private pair of folder inventories

Run `python3 -B reconcile.py < "$PAIR"` separately for each mailbox. Example input
is `{"source":{"INBOX":["a","a"],"Sent":[]},"destination":{"INBOX":["a"],"Sent":[]}}`.
List every folder, including empty ones, after matching special folder names.
Use stable private content fingerprints including attachments and normalized
internal dates and persistent flags. Exclude provider-specific UIDs and volatile
flags. A Message-ID alone is insufficient. Verify folder completeness, access
and counts independently. A zero result proves only the supplied lists agree.
Repeat after interruption, after routing changes and before retirement.
Missing items require investigation and a scoped retry. Review destination-only
items for new mail or duplicates. Never delete them automatically.
