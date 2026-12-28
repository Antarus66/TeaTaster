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
2. Forward only `support@teawheel.com` and `privacy@teawheel.com` to the
   owner's verified, monitored destination mailbox. Keep the forwarding
   target in the provider console. Never put it in Git, public TXT records,
   screenshots, the browser build or a public contact field. Keep privacy
   requests accessible only to authorized readers. Disable catch-all routing.
3. Use the mail provider's actual MX records. Configure authenticated
   sending for each public alias with the outgoing provider. Check existing
   SPF before editing it, enable DKIM, and review DMARC alignment. Do not
   publish guessed values or create a second SPF policy.
4. After authorization, send a harmless unique test to each alias from an
   independent mailbox. Confirm receipt, reply as the corresponding alias
   and check delivery, sender, reply address, signatures, raw headers and
   authentication results for leakage of the private address. Send a reply
   back and check routing again. Record only date and pass or failure per
   route. DNS records alone cannot demonstrate either direction works.
5. Update the supplier inventory for the forwarding and receiving services.
   Check the account privacy link during a pending terms update and signed
   out. Confirm someone monitors both addresses and handles deletion requests.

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
| Google | `https://teawheel.com/accounts/google/login/callback/` |
| Facebook | `https://teawheel.com/accounts/facebook/login/callback/` |

Use `https://teawheel.com/` as home, `https://teawheel.com/terms` for terms
and `https://teawheel.com/privacy` for privacy and deletion instructions.
Verify the actual published documents and [provider requirements](../backend/tea/features/accounts/README.md#production-urls-and-removal)
before submitting registrations. Test sign-in, session deletion and provider
removal with the site closed to the public.

## Promotion checkpoint

Run `node docs/legal/operator-preview.mjs` to review the registered office,
IČO and trade register in each operator notice. After verifying the origin
and both aliases, update those three fields in [operator.json](operator.json).
The registration paragraphs are drafts for a new [notice version](../docs/legal/README.md).
Keep historical versions intact. Review the actual providers and disclosures
in all languages before producing snapshots. Validate the public identity,
compare both notice builds and run the real provider URL check with the
approved configuration. Complete the [release checks](HOSTING.md) on the
same revision. Neither domain registration nor these checks opens access.
