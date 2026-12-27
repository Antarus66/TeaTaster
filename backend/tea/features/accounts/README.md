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
