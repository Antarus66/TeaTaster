# Accounts

Use [urls.py](urls.py) and the [product routes](../../urls.py) to trace login, provider callbacks and session routes.
[Adapters](adapters.py) handle the development callback and the retry redirect.
[Views](views.py) select the provider, resolve identity and manage sessions.
[Serializers](serializers.py) describe the public `Account` and `Session` fields.

## Provider routes

Start login with `POST /accounts/<provider>/login/`. An unknown provider returns 404.
The `next` field accepts `/`, `/collection` and `/new-degustation`. Other values return to `/`.
Missing credentials, cancellation and invalid state redirect to `/?signin=retry`.

| Provider | Callback | Reverse name |
| --- | --- | --- |
| GitHub | `/accounts/github/login/callback/` | `github_callback` |
| Google | `/accounts/google/login/callback/` | `google_callback` |
| Facebook | `/accounts/facebook/login/callback/` | `facebook_callback` |

Local GitHub mode uses `http://localhost:3000/api/auth/callback/github` only for `localhost:8080`.
Use the same URL for authorization and token exchange.

## Production provider inventory

Use the exact HTTPS `PUBLIC_ORIGIN` followed by the callback path above
for both registration and token exchange. Use separate production apps.
The deployment preflight rejects insecure origins, unexpected hosts,
development overrides and invalid secrets. API startup compares each
configured provider with the approved options in [social.py](../../../config/social.py).
Do not install additional database-backed SocialApps.

| Provider | Permissions and possible incoming fields | Retain |
| --- | --- | --- |
| GitHub | No extra scopes. Public profile can include login, name, avatar, contact and biography. No email endpoint request. | Numeric ID as UID, display name, local username and optional HTTPS avatar. |
| Google | `profile`. Profile or ID token can include subject, names, picture, locale and incidental email. | Subject or legacy ID as UID, display name, local username and optional HTTPS picture. |
| Facebook | Basic public profile. Graph fields limited to `id`, `first_name`, `last_name`. | App-scoped ID as UID, display name and local username. |

The provider and UID identify the account. The session uses the name
and optional avatar. Email is optional, discarded on receipt and never
used to join accounts. Existing local email addresses remain unchanged.
Provider access and refresh tokens are transient. For existing deployments,
confirm returning logins, then count legacy tokens with
`python manage.py remove_provider_tokens`. After approval, repeat with
`--apply`. The command removes tokens only for the listed providers.
It preserves accounts and does not revoke external grants. Old profile
payloads are replaced with filtered fields on the next provider login.

Review existing app grants in the provider dashboards. GitHub may reuse
prior permissions when scope is omitted. See
[GitHub OAuth authorization](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps),
[Google production verification](https://developers.google.com/identity/protocols/oauth2/production-readiness/brand-verification)
and [Meta deletion requests](https://developers.facebook.com/documentation/development/create-an-app/app-dashboard/data-deletion-callback).
Verify the actual privacy, terms and deletion pages on the registered
origin and record which providers accept instructions before launch.

## Recent identity confirmation

Submit the existing CSRF-protected form for the active provider with
`next=/account` and exactly one `purpose=export` or `purpose=delete`.
Regular sign-in never issues proof. The provider must complete a fresh
OAuth exchange for the current provider UID, owner and session. The
provider controls whether to require a password again. The return
redirects to `/account` without executing either action. Failure returns
to the existing retry page and preserves the signed-in owner.

Use `has_recent_proof(request, purpose)` from [services.py](services.py)
for display. On the confirmed POST or DELETE, enforce CSRF and ownership,
lock the owner, then require `consume_recent_proof(request, purpose)`
inside the action transaction. A false result must stop the action.
Each challenge and proof expires after five minutes. Deleting its
database session marker makes consumption single-use across workers.
Transaction rollback restores the marker. Expired markers contain no
account identifiers and are removed by `python manage.py clearsessions`.
Keep the database session backend and run regular session cleanup.

## Session routes

Use `/api/v2/session/`. The browser requests
[negotiated navigation](../../../PRIVATE_API.md#negotiated-navigation).
It reads `user` and `csrf` from `data` and uses the offered sign-in or
sign-out actions. Direct clients may request `application/json` for
the same fields at the top level.

- GET returns a null user for a guest. Login provisions the identity.
  Members receive a stable UUID, display name, optional image and role.
  Staff need superuser status for the admin role and Django Admin access.
  GET and HEAD leave account data unchanged. A missing identity on an
  authenticated account returns 503. Keep session responses private.
- DELETE requires a session, a valid `X-CSRFToken` and no body. Success
  invalidates only this session and returns 204 without a body. Guests
  and invalid CSRF proof receive 403. A body or `X-Share-Revision` on
  an authorized DELETE returns 400. Unsupported response media returns
  406. Application errors use `application/problem+json`.

The former v1 session and logout operations return 404. Reload older
tabs to rediscover the current owner. Preserve any pending drafts.
Keep session details, CSRF values and callback parameters out of logs.

Use [feature tests](tests/) and the [backend verification command](../../../../testing/backend/README.md).
