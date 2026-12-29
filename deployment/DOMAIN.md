# Tea Wheel domain preparation

The planned canonical address for Tea Wheel is **https://teawheel.com**.
Domain control, mail delivery and release
approval are separate checks. This file records intent only.

Run `python3 -B deployment/domain_preview.py` from the repository root.
It reads the [plan](domain-plan.json) and checks the application's actual
gateway policy and provider paths offline. The example staff host remains
a fixture. Never use the preview as a production config or provider approval.

## Domain and mail

1. Confirm control at the registrar, renewal cost, renewal method, account
   recovery and MFA. Check delegated nameservers and save a private copy
   of existing DNS records. Keep DNS with the current provider if it
   supports the required records. Preserve existing mail records.
2. Keep registration at Český hosting. Under **E-maily**, confirm that
   the [included mailbox](https://www.cesky-hosting.cz/napoveda/domeny-a-dns/parkovani-domeny/)
   remains available with external DNS. Use it for `support@teawheel.com`.
   Keep the separate paid mailbox for `privacy@teawheel.com`.
   Confirm both services continue with external DNS. Keep catch-all off.
   Prefer direct IMAP and authenticated SMTP or webmail. The Gmail mobile
   app can show a separate IMAP account in **All inboxes**. Use the full
   address to sign in to [the provider's mail servers](https://www.cesky-hosting.cz/napoveda/e-maily/nastaveni-postovniho-klienta/).
   Use TLS on `mail.cesky-hosting.cz` port 993 and
   `smtp.cesky-hosting.cz` port 465 for human replies. Keep application
   mail separate. [External forwarding can reject messages](https://www.cesky-hosting.cz/napoveda/e-maily/sprava-emailove-schranky/)
   even when **Nechat kopii na serveru** is enabled.
   Keep any approved private destination solely in the provider console.
3. Use the mail provider's actual MX records. Configure authenticated
   sending for each mailbox with the outgoing provider. Check existing
   SPF before editing it, enable DKIM, and review DMARC alignment. Do not
   publish guessed values or create a second SPF policy.
4. After authorization, send a harmless unique test to each mailbox from an
   independent mailbox. Confirm receipt, reply as the corresponding address
   and check delivery, sender, reply address, signatures, raw headers and
   authentication results for leakage of the private address. Send a reply
   back and check routing again. Record only date and pass or failure per
   route. DNS records alone cannot demonstrate either direction works.
5. Update the supplier inventory for the actual mail and DNS providers.
   Check the account privacy link during a pending terms update and signed
   out. Confirm someone monitors both addresses and handles deletion requests.

## First DNS migration

**Hold delegation until key rotation is coordinated.** On 28 December
2026 support confirmed that mail can continue with external DNS if the
provider's records are copied. The [general DKIM guide](https://www.cesky-hosting.cz/napoveda/e-maily/dkim/)
describes provider-managed DNS. Leave automatic key regeneration
enabled pending a decision.
Copying the current keys alone cannot protect future replies.

On 29 December 2026 support confirmed that automatic replacement cannot
continue with external DNS. The provider has no CNAME targets, delegation of
`_domainkey` or option to receive replacement records in advance. The
provider normally replaces keys every six months. Support can stop this
on request and confirm completion in writing. The operator must approve
that change separately. Do not request a new key during delegation.

Before switching, agree on the handling of both SMTP and webmail. Verify
the active public TXT values against the panel and every server in both
zones. Repeat this immediately before delegation. Stop on any mismatch.
Keep incoming mail and monitoring active.

For a later planned or emergency replacement with external DNS, use the
following procedure.

- Arrange access to the provider and DNS with the operator. Record the
  affected selectors, cached TTLs, contact route and the next review.
  Hold outgoing messages, including scheduled replies, from both addresses.
  Confirm the hold before a planned replacement.
- On an authorized request, support changes the keys first and then sends
  the new public records. Update the TXT values in all serving zones.
  Check the full values on every authoritative server and independent
  resolvers. Support estimates up to an hour after the update. Verify
  actual answers before resuming mail.
- Support expects incoming mail to continue. Test it separately for each
  address. Send only controlled test replies until SPF, DKIM and DMARC
  pass on both routes. If verification fails, keep the hold and reconcile
  the active signer and records with support. Restoring an old TXT record
  cannot restore the signing key.
- Rehearse this procedure without changing the keys. Record the owner,
  verification and recovery steps privately. Keep delegation pending if
  a safe outbound hold or a tested recovery route is unavailable.

1. Keep the existing delegation while preparing the public Route 53 zone.
   Request the CloudFront certificate for `teawheel.com` in `us-east-1`.
   Put the ACM validation CNAME in both zones and retain it for renewal.
   Copy live mail, verification and unrelated records. Use the new zone's
   own NS and SOA. Recheck changes immediately before switching.
2. Replace parking records in the new zone with an apex A alias to the
   closed distribution. Add the AAAA alias only if IPv6 is enabled. Check
   answers on each assigned server, certificate validity and denial of
   application access on the canonical host and default service URLs.
3. Check TTLs and parent DS records against the [AWS migration guide](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/migrate-dns-domain-in-use.html).
   After authorization use **DNS → Nameservery → Změnit nameservery** at
   Český hosting with the four assigned servers. Retain the old zone through
   propagation. Verify external DNS, TLS and application denial, then repeat
   both mail tests. If verification fails, keep access closed and follow
   the approved plan to restore the prior delegation and DNSSEC state.
   Keep the distribution closed and both zones serving the required mail
   and validation records while caches expire. Check the parent delegation
   and DS records again, then retest both addresses and application denial.
   The observed parent NS TTL was 48 hours. Refresh it before the switch.

## Website and sign-in

- Bind `PUBLIC_HOST` to `teawheel.com`. Use `https://teawheel.com` without a
  trailing slash for both `PUBLIC_ORIGIN` and `TEA_PUBLIC_ORIGIN`.
- After authorization, validate the certificate using the exact DNS values
  issued for it. Point the apex to the closed CloudFront distribution with
  the DNS provider's supported apex alias mechanism. Keep the origin private.
  Follow [edge verification](EDGE.md). Do not point DNS directly at Lightsail.
- The current edge allows one host. Leave `www` unconfigured unless a
  separate TLS redirect is approved and tested. Keep sign-in callbacks on
  the apex. Do not create a public staff hostname from the example config.

| Provider | Planned exact callback |
| --- | --- |
| GitHub | `https://teawheel.com/accounts/github/login/callback/` |
| Google (off for the first release) | `https://teawheel.com/accounts/google/login/callback/` |
| Facebook (off for the first release) | `https://teawheel.com/accounts/facebook/login/callback/` |

Use `https://teawheel.com/` as home, `https://teawheel.com/terms` for terms
and `https://teawheel.com/privacy` for privacy. For Meta select **Data deletion
instructions URL** and use `https://teawheel.com/privacy#data-deletion`.
Verify public HTTPS access without a session and check the instructions
in all three languages. Confirm that Meta accepts the link and approves
the app for public use before enabling Facebook. Do not select the callback
option for an instructions page.
Verify the actual published documents and [provider requirements](../backend/tea/features/accounts/README.md#production-urls-and-removal)
before submitting registrations. Test enabled sign-in, session deletion and
provider removal with the site closed to the public. Verify that disabled
providers have no credentials, sign-in forms or usable callback routes.
Keep Google off until its [brand review](https://developers.google.com/identity/verification/authentication-policy-compliance)
and production configuration are complete. Opening the application cannot
enable either provider. Follow the [release flags](../docs/feature-flags.md#sign-in-providers)
for later activation.

### Private GitHub-only route check

After authorized private preparation, use the protected candidate ID and its
stored identity. Supply a read-only function that returns the current
admission record and ETag, as in `Site.gate()`. Keep cloud credentials
outside the browser. Follow [tester admission](EDGE.md#admission-and-revocation)
to give a fresh isolated synchronous Playwright Python context only the
short-lived tester cookie. Use [APIRequestContext](https://playwright.dev/python/docs/api/class-apirequestcontext#api-request-context-fetch)
with support for `max_retries` (1.46 or later). Disable tracing, network
logging and browser state persistence. Invoke the check from the reviewed
checkout in that same process.

```python
from deployment.auth_probe import probe

try:
    result = probe(context, candidate=candidate_id, identity=identity, gate=read_gate)
finally:
    context.close()
```

Record only the returned summary in the restricted record. Stop on failure.
Revoke tester access under the [edge procedure](EDGE.md#admission-and-revocation).
The check verifies anonymous GitHub-only discovery, sends a CSRF-protected
login POST and a callback GET without a code for Facebook and Google,
and rechecks the guest and gate. It follows no redirects. Both disabled
routes must return 404. Verify absence of credentials and outbound exchanges,
both sign-in surfaces, actual GitHub login, logout and deletion independently
under [provider evidence](../testing/deployment/LAUNCH.md#provider-evidence).
This check cannot approve release.

Run the offline cases without Playwright or a provider account with
`python3 -B -m unittest discover -s testing/deployment -p test_auth_probe.py`.

## Promotion checkpoint

Run `node docs/legal/operator-preview.mjs` to review the registered office,
IČO and trade register in each operator notice. Recheck the planned origin and both mailbox
addresses in [operator.json](operator.json) against the release inputs.
The registration paragraphs are drafts for a new [notice version](../docs/legal/README.md).
Keep historical versions intact. Review the actual providers and disclosures
in all languages before producing snapshots. Validate the public identity,
compare both notice builds and run the real provider URL check with the
approved configuration. Complete the [release checks](HOSTING.md) on the
same revision. Neither domain registration nor these checks opens access.
