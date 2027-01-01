# Proposal

## Why

Visitors opening teawheel.com see a parked page or a certificate error before they can reach the working www site. DNS alone cannot return an HTTPS redirect.

## What Changes

- Prefer an included Český hosting redirect if it supports independent apex certificate issuance, automatic renewal and safe request handling on IPv4 and IPv6.
- Otherwise price and verify a dedicated redirect endpoint. Require owner approval before provider contact, costs or live changes.
- Test temporary redirects and rollback before enabling permanent redirects to https://www.teawheel.com/.

## Capabilities

### New Capabilities

- `apex-redirect` covers TLS, safe forwarding and isolation of the existing services.

### Modified Capabilities

None.

## Impact

Only apex web handling changes. Preserve DNS hosting, registration, mail, validation records, www and all application settings. No UI, API or backend changes.

**Parallel implementation.** No known prerequisite change. This change owns the apex section of `deployment/DOMAIN.md`, redirect settings and any dedicated endpoint under `deployment/apex/`. Serialize runbook edits and DNS operations with `deploy-lightsail-neon` (task 6.10 owns www) and `prepare-first-production-release` (release verification). Read-only checks for `verify-public-launch-readiness` can proceed independently against unchanged www.
