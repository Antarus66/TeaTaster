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

The table describes supported integrations. Only enabled providers have
credentials or login forms. The [release flags](../../../../docs/feature-flags.md#sign-in-providers)
enable only GitHub for the first release. Google and Facebook remain available
locally. Their production callbacks must reject requests without exchanging a
code. Keep disabled providers’ existing records available for privacy
requests. Never infer identity from another provider's email.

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
confirm returning logins, then count legacy rows with
`python manage.py remove_provider_tokens`. Resolve the grant review
below before approving `--apply`. This removes local token rows for
the listed providers only. External grants and accounts remain intact.
The next provider login replaces old payloads with filtered fields.

## Production URLs and removal

From the repository root use Node 24 and Python 3.12. Run
`python3 deployment/provider_urls.py --preview` for illustrative URLs.
For production, export the [approved public identity](../../../../frontend/ARCHITECTURE.md#public-identity)
and run `python3 deployment/provider_urls.py --config /secure/tea/config.json`.
The [registration tool](../../../../deployment/provider_urls.py) checks the
gateway origin, effective release, profile and both notice snapshots.
It prints public links only. It never contacts a provider or writes settings.

Use the stable homepage, `/privacy` and `/terms` paths on the same origin.
The privacy page also carries deletion instructions. Keep version links
for historical documents. Check the actual app type and registration
before enabling traffic. The following decisions use the public provider
guidance reviewed on 2026-12-27.

| Provider | Registration checks | Selected removal mechanism |
| --- | --- | --- |
| Google web OAuth | Verify domain and brand, homepage description, privacy and terms links, contact and redirect URI. Disclose Google data access, use, storage and sharing. [OAuth policies](https://developers.google.com/identity/protocols/oauth2/policies) and [brand verification](https://developers.google.com/identity/protocols/oauth2/production-readiness/brand-verification) | Use the privacy instructions. The reviewed web OAuth guidance specifies no mandatory deletion callback. |
| Meta Facebook Login | Set app domain, monitored contact, privacy, terms and valid OAuth redirect URI. [App settings](https://developers.facebook.com/documentation/development/create-an-app/app-dashboard/basic-settings) | Select the **instructions** option for User Data Deletion and supply `/privacy#data-deletion` as an absolute URL. Meta permits instructions in the privacy policy and describes a [separate optional callback](https://developers.facebook.com/documentation/development/create-an-app/app-dashboard/data-deletion-callback). |
| GitHub OAuth App | Set homepage and authorization callback. Verify prior permissions because omitting scope can reuse earlier grants. [OAuth registration](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app) and [authorization](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps) | Link the privacy instructions from the homepage. The reviewed OAuth App registration describes no deletion webhook field. |

Open each link signed out. Verify the operator receives requests at
the published privacy address, including after a provider is disconnected.
Verify identity and clarify whether the requester wants only provider data
removed or explicitly wants to close the whole account. Protect other
owners and unrelated data. Full closure uses the account erasure service
after verification and confirmation. A request, OAuth return or external
unlink alone never authorizes full erasure. If the selected product
requires a machine callback, stop release and implement the verified
provider-specific contract before registration.

### External grants

Review Google project and client ownership before retiring permissions.
[Google policy](https://developers.google.com/identity/protocols/oauth2/policies)
requires revocation when access or previously granted scopes are no longer
needed. Follow [Google's revocation procedure](https://developers.google.com/identity/protocols/oauth2/web-server#tokenrevoke)
for the confirmed user and project before removing affected credentials.
Revocation can invalidate that user's grants across **all** clients in
the project. Local rows alone cannot establish that scope or intent.
Never bulk-revoke grants on sign-in or logout. If a necessary revocation
cannot be verified, keep it open and resolve it with the provider before
sign-off. Keep credentials and personal information out of evidence.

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

## Email and password accounts

Start the local gateway with `TEA_LOCAL_PASSWORD_AUTH=1` to offer email
sign-in, signup and recovery. Django prints verification and reset messages
to the API container's console. Use a disposable address and follow the
link in the local browser. `TEA_LOCAL_UNVERIFIED_EMAIL=1` is available for an
isolated local smoke test. Production settings reject this switch.

Production supports password login with `TEA_PASSWORD_AUTH=1`. Account
verification and password recovery also require `TEA_PASSWORD_AUTH_MAIL=1`
and an authorized SMTP sender.

- Lightsail uses the reviewed `password_auth` profile and pinned API credential.
  Account mail uses SES Frankfurt on port 587 and
  `accounts@notify.teawheel.com`. The deployment supplies the regional
  SMTP username as `TEA_SMTP_USER` and the API's reviewed password as
  `TEA_INPUT_SMTP_PASSWORD`.
- For a file-based API deployment, set `TEA_SMTP_HOST`, `TEA_SMTP_PORT` (587
  by default), `TEA_SMTP_USER` and `TEA_SMTP_FROM`. Mount the password at
  `/run/secrets/SMTP_PASSWORD`. Both paths use authenticated STARTTLS.

Verify delivery privately before enabling public signup and reset.
To disable delivery, turn off `TEA_PASSWORD_AUTH_MAIL` and remove SMTP
settings and credentials. Existing verified accounts can still sign in
while password login is enabled.
