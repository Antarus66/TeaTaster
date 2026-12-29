# Tea Wheel domain preparation

The planned canonical address for Tea Wheel is **https://www.teawheel.com**.
Domain control, mail delivery and release
approval are separate checks. This file records intent only.

Run `python3 -B deployment/domain_preview.py` from the repository root.
It reads the [plan](domain-plan.json) and checks the application's actual
gateway policy and provider paths offline. The example staff host remains
a fixture. Never use the preview as a production config or provider approval.

## Domain and mail

1. Confirm control at the registrar, renewal cost, renewal method, account
   recovery and MFA. Check delegated nameservers and save a private copy
   of existing DNS records. Keep DNS with Český hosting. Preserve existing mail records.
2. Keep registration at Český hosting. Under **E-maily**, confirm that
   the [included mailbox](https://www.cesky-hosting.cz/napoveda/domeny-a-dns/parkovani-domeny/)
   is active. Use it for `support@teawheel.com`.
   Keep the separate paid mailbox for `privacy@teawheel.com`.
   Verify both local inboxes before disabling personal forwarding.
   Recheck delivery afterwards. Keep catch-all off.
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

## Website record change

Keep the nameservers, DNSSEC, registration, mail and automatic DKIM
rotation at Český hosting. On 29 December 2026 support confirmed that it
does not offer an apex ALIAS, ANAME or CNAME flattening. Use the supported
[subdomain CNAME](https://www.cesky-hosting.cz/napoveda/domeny-a-dns/sprava-dns/)
for www. Keep the existing Route 53 zone undelegated. Review its charges
separately. Do not remove it or its records as part of this procedure.

1. Save all current www records and their TTLs privately. Check each
   authoritative server, wildcard answers, DNSSEC, mail and both DKIM
   selectors. Stop if records disagree or an unrelated service uses www.
2. Check for an issued [CloudFront certificate](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/cnames-and-https-requirements.html)
   covering `www.teawheel.com` in `us-east-1`. The bare name alone is
   insufficient. After authorization add only the exact ACM validation
   CNAME at Český hosting and retain it for renewal. Preserve prior
   validation records. Check the certificate and expiry again.
3. Bind only the www website name and certificate to the approved
   distribution. Confirm the closed [edge](EDGE.md) denies application
   access over HTTPS with the www hostname before changing its DNS.
   Verify the default distribution and Lightsail endpoints also deny access.
4. After authorization replace only conflicting website records at www
   with one CNAME to the verified distribution hostname. Do not use
   a URL, a fixed IP, the Lightsail endpoint or a CNAME at the bare name.
   Preserve unrelated records. Check all authoritative servers and
   independent resolvers. Verify TLS, application denial, certificate
   validation, DNSSEC and both mail round trips after propagation.
5. On failure keep the edge closed. Restore the exact previous www records
   and TTLs under the authorized rollback plan. If www was absent, remove
   only the new www record. Verify cached answers expire and repeat the
   denial and mail checks. Do not change nameservers.

The bare address is outside the application. Treat any
[parked-domain redirect](https://www.cesky-hosting.cz/clanky/novinky/pohodlne-presmerovani-parkovanych-domen-vcetne-https-1258/)
as a separate operation. Confirm certificate renewal and that www stays
independent. Verify HTTPS and rule out loops before enabling a redirect.
Do not pass login codes or private query strings through the bare address.

## First DNS migration

This section is deferred. It applies only if the owner later authorizes
a change of nameservers. Do not use it to configure the www release.
Recheck all targets and certificate names before any future migration.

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

Do not reuse the previous apex cutover steps. Rehearse all mail,
validation, website and rollback records for the selected host first.

## Website and sign-in

- Bind `PUBLIC_HOST` to `www.teawheel.com`. Use `https://www.teawheel.com`
  without a trailing slash for `PUBLIC_ORIGIN` and `TEA_PUBLIC_ORIGIN`.
- Use the exact www URLs for registration and token exchange. Do not
  register a redirect through the bare domain. Keep staff routes on the
  same restricted www host. Retain both mail addresses at `@teawheel.com`.

| Provider | Planned exact callback |
| --- | --- |
| GitHub | `https://www.teawheel.com/accounts/github/login/callback/` |
| Google (off for the first release) | `https://www.teawheel.com/accounts/google/login/callback/` |
| Facebook (off for the first release) | `https://www.teawheel.com/accounts/facebook/login/callback/` |

Use `https://www.teawheel.com/` as home, `https://www.teawheel.com/terms` for terms
and `https://www.teawheel.com/privacy` for privacy. For Meta select **Data deletion
instructions URL** and use `https://www.teawheel.com/privacy#data-deletion`.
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
