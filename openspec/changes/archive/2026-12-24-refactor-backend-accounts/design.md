# Design

## Context

The [current identity module (original `tea/identity.py`)](../../../../backend/tea/features/accounts) supplies login, provider adapters and session endpoints. The [settings](../../../../backend/config/settings.py) load the social adapter by dotted path. The custom admin site checks superuser access separately.

## Goals / Non-Goals

**Goals**

Separate allauth integration from the HTTP boundary. Preserve social identities across repeat logins and deployment modes.

**Non-goals**

Keep provider configuration, account linking, session storage, the admin site and all return paths unchanged. Keep shared ownership in `common/`.

## Decisions

### 1. Route existing providers

Under `backend/tea/features/accounts/`, use `adapters.py` for the social adapter and local GitHub adapter. Use `urls.py` for provider callbacks. Preserve `github_callback`, `google_callback` and `facebook_callback`. Keep callback dispatch and token exchange consistent. Change only the social adapter setting and associated formatting in `backend/config/settings.py`.

Preserve the local callback at `http://localhost:3000/api/auth/callback/github` only for the existing localhost:8080 development condition. Other hosts use the provider callback. Keep cancellation, denied access, invalid state and missing credentials on their existing paths.

### 2. Split the account API

| File | Contract |
| --- | --- |
| `views.py` | Handle POST login, GET session and POST logout. Keep the provider allowlist and fallback destination. |
| `serializers.py` | Keep guest null user and CSRF token. Return the stable identity UUID, name, optional image and role for a member. |
| `tests/` | Retain the social, session and access tests from the preparation change. Reuse shared OAuth data. |

Accept only `/`, `/collection` and `/new-degustation` as return destinations. Preserve the session's no-store policy. Keep the 204 logout response and the 404 for an unknown provider. Retain the first social account image and the existing display name fallback. Keep both staff and superuser checks for the admin role. Preserve separate Django Admin admission.

Use the ORM directly for simple identity lookup. A new service abstraction would add no independent workflow. Keep external data exchange in adapters. Do not copy authorization policy into providers.

## Risks / Trade-offs

- A stale setting can fail only during sign-in. Exercise provider dispatch and adapter import in a fresh process.
- Changing callback names can break reverse resolution. Compare all three redirects and local GitHub behavior.
- Mock authentication can hide a CSRF regression. Run the existing CSRF client test alongside browser journeys.

## Migration Plan

Switch settings, URL imports and provider code together. Remove the old module only after a repository import scan. Merge after the accounts checks. Revert that unit if callbacks or session state differ.
