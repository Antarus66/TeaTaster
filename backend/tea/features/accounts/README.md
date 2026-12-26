# Accounts

Use [urls.py](urls.py) to trace login, provider callbacks and session routes.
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

- `GET /api/v1/session/` and `GET /api/v2/session/` return `user` and `csrf`.
  Guests receive a null user. Login provisions the identity. If the identity
  is missing, a read returns 503 and leaves the database unchanged.
  Members receive a stable UUID, display name, optional image and role.
  Staff need superuser status for the admin role and Django Admin access.
  Keep session responses private. Never store them in a cache.
- `POST /api/v1/logout/` and `DELETE /api/v2/session/` require a session
  and a valid `X-CSRFToken`. Send no request body with DELETE.
  Success invalidates only this session and returns 204 without a body.
  Guest requests and invalid CSRF proof return 403. V2 rejects a DELETE
  body or a legacy share revision with 400. V2 errors use
  `application/problem+json`. Request a JSON representation to avoid 406.

Use [feature tests](tests/) and the [backend verification command](../../../../testing/backend/README.md).
