# Tasks

## 1. Backend identity

- [x] 1.1 Install and configure the three Django social providers and document callback paths. Test successful, repeated and cancelled logins with mocked provider exchanges.
- [x] 1.2 Expose session lookup and protected sign-out. Verify cookie session invalidation and rejected unsafe requests missing CSRF tokens.
- [x] 1.3 Configure administrator access and reusable owner filtering. Run API and Django Admin permission tests for all three roles.

## 2. Browser cutover

- [x] 2.1 Replace SessionProvider, header login and logout handlers with Django session state. Test signed-out, authenticated and failed lookup rendering.
- [x] 2.2 Route provider callbacks, remove legacy NextAuth handlers and dependencies and update environment examples. Run browser sign-in, return and sign-out for all provider fixtures and verify the production build.
