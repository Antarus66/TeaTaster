# Production sign-in

## Context

The backend owns OAuth. The browser submits provider forms and consumes the session response. A development GitHub callback override exists. Application settings copy provider options into production.

## Goals / Non-Goals

Preserve Google, Facebook and GitHub login, safe redirect handling and the existing chooser order. Add no new profile fields to the general session. Do not configure external dashboards or purchase services during planning.

## Decisions

Use `v2_session` and `v2_delete_session` with the offered sign-out action. Keep sign-in as a CSRF-protected provider form POST and keep the registered callback paths outside product routing. Provision identity at login only after any required registration decision. GET and HEAD never provision identity. A missing authenticated identity yields 503 and preserves pending work. Renew session discovery and CSRF after identity transitions. Keep provider removal callbacks separate from owner-initiated account erasure.

### Provider availability

The release owns three boolean settings in `backend/config/flag_keys.py`.
The first production profile enables GitHub and disables Facebook and Google.
The reviewed profile controls credential delivery and route registration.
After the release permits Facebook, its server-side `auth_facebook`
LaunchDarkly decision also controls session discovery, authorization,
callbacks, pending registration and account verification. The service uses
one decision for guests and members and defaults to off when it has no
boolean result. Local switches exercise each
combination without credentials or network calls to a flag vendor.
A remote rollout must never enable an unconfigured identity provider.

Return the three keys in the existing browser flag list. Regenerate the API
types, validators and constants together. Keep the keys optional for older
session responses. Read only the current session. Filter the shared provider
buttons by the offered forms and decisions. Keep the existing size, keyboard
order and labels. For a legacy session with no provider decisions, use only
offered forms. If no provider is available, show the existing recovery
message. A browser decision cannot grant access or prove identity.

Keep all three evidence rows for every release. Require a live authorization,
callback, exchange, cancellation, retry, invalid state rejection, repeat
login, safe return and logout for each enabled provider. For each disabled
provider disabled in the release require no credentials. With either gate
off, require no button, no token exchange and denial of both direct login
and callback. Recheck the approved notices and both
evidence sets whenever the profile changes.

### Provider boundary

Check production settings against the trusted origin `https://www.teawheel.com`. Confirm /accounts/{provider}/login/callback/ matches registration and token exchange. Reject bare-domain callbacks. Reject the local GitHub adapter, host injection, insecure redirects and incomplete credentials in production. Keep mock and development paths separate. Protect provider state, CSRF, secure cookies and safe return paths. The current login allowlist covers /, /collection and /new-degustation. Add only the exact /account destination for verified return. Reject external, protocol-relative and encoded substitutes. Preserve the existing fallback. Never emit access tokens, codes or callback queries in logs.

Inventory each provider’s requested fields, scopes, account mapping and actual retained values. Retain the minimum verified identity. Avoid email-based automatic linking. Treat provider email as optional. Prevent unused token persistence and remove obsolete tokens after verifying login compatibility. Review provider permissions before deployment. Reference the public privacy, terms and deletion instructions in every relevant production registration. Check against [Google’s production guidance](https://developers.google.com/identity/protocols/oauth2/production-readiness/brand-verification).

### Identity and removal contracts

Use Meta’s [instructions option](https://developers.facebook.com/documentation/development/create-an-app/app-dashboard/basic-settings).
Link to the deletion paragraph on the current privacy page at
`/privacy#data-deletion`. Use the shared NoticeBody template on that page.
Do not place a duplicate target in a dialog. Preserve the wording and
digests of prior notices. Keep the privacy address and deletion steps in
the final paragraph of each new privacy translation. Check the target
without sign-in in Pages/Notices and through the gateway in all three
languages. A GET must never initiate deletion. Keep a request about data
from one provider separate from confirmed account erasure. Before enabling
Facebook, verify the live link and Meta approval on the application.


Provide a recent verification result bound to the current session, immutable provider principal, timestamp and intended account action. Require actual renewed provider verification. Never infer freshness from merely opening an existing session. Reject mismatched identity, replay, timeout and unsafe destinations. A return grants no deletion by itself. The acceptance worker owns pending signup logic and the account worker owns explicit action confirmation.

Check current provider dashboard requirements for each enabled integration. Prefer existing public deletion instructions when permitted. Add a machine callback only where mandatory. Authenticate it with the provider’s supported verification library, validate application and identity binding, handle duplicate delivery idempotently and return the prescribed status without personal payloads. Scope removal to the provider duty. Never treat unlinking alone as user confirmation to erase a whole multi-provider account. Exercise the verified account erasure service for a valid full removal request.

### Integration checks

Verify GET /api/v2/session/ and bodyless DELETE /api/v2/session/ with CSRF. Require empty 204 and fresh anonymous discovery after logout. Verify the public form, callback, session, logout, pending acceptance and same-owner proof using mock provider journeys. Record the enabled login flows and disabled provider denials separately per candidate. A mock cannot establish dashboard state.

Use the [v2 contract](../../../backend/PRIVATE_API.md) for all product requests. Start at GET `/api/v2/session/` with `Accept: application/vnd.tea-taster+json`. Keep the validated envelope bound to the current account generation. Follow only offered relations and pass the original observation as `from`. In account feature types derive full responses from generated operations by method, status and media. Use `navigate<ResponseAlias>` with a literal operation ID, then extract data. Use `command` for empty 204. Keep direct plain JSON probes separate. Keep controls, CSRF and credentials out of drafts. Reject missing controls, unsafe targets and owner changes without guessing a URL or retrying a write.

Regenerate both schema and validators from the updated development gateway. Supply independent valid, invalid and forbidden examples. Exercise strict runtime checks against real responses during implementation and again before completion. Check server denials separately when the generator covers only success bodies. Never weaken the verification harness.

Document plain JSON and negotiated responses, bodyless HEAD for reads and the exact success and error variants. Validate `application/problem+json` by type and HTTP status. Keep private responses no-store with Cookie and Accept variance. Retain the operational readiness probe and development readers under v1. Reject retired product requests without fallback. Extend the closed control inventory, generated pair and independent live cases together before relying on new operations.

## Risks / Trade-offs

- Provider-specific permissions drift → compare approved scopes, exact domain and active URLs before sign-off.
- An invalid callback could trigger data loss → reject unknown identities and test invalid, duplicate and cross-account requests.

## Migration Plan

Verify isolated provider configuration first. Coordinate actual callback registration and origin changes with the deployment owner. Restore the last compatible configuration on failure. Keep public access closed until all enabled providers pass.
