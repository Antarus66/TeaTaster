# Proposal

## Why

The documented deployment command accepts local credentials and debug mode, gives the API PostgreSQL superuser privileges on a fresh volume, and fails its readiness check with a domain-only host list. Before opening Tea Taster to the internet, operators also need evidence that the actual HTTPS edge protects sign-in, administration and high-cost requests. See [security review, findings 1–3](../../../../security_best_practices_report.md#high-priority-before-public-deployment).

## What Changes

- **BREAKING** for deployment operators. Replace the base-file production instructions with a dedicated production entry point. Reject insecure configuration before starting services. Keep the existing local, callback and browser-test workflows.
- Separate database bootstrap, migration and runtime credentials. Support fresh databases and a rehearsed, recoverable transition for existing data.
- Accept one canonical HTTPS origin through a trusted edge. Keep service ports private, make internal readiness work with a strict host list, and verify cookies, CSRF and all three OAuth callbacks.
- Require an MFA-protected staff access path in front of Django admin. Bound login, public sharing and costly API traffic. Capture security events without exposing bearer URLs, credentials or notes.
- Require a release checklist linking the exact build and configuration to local results and observations from the production candidate. Keep public rollout blocked while high-priority controls lack evidence.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `application-platform` covers production startup, least-privilege database access, readiness, ingress, request limits, security events and release checks.
- `account-access` covers provider callbacks and cookie sessions through the production proxy, plus staff admission before Django admin authorization.

## Impact

Remaining production verification targets the integrated v2 product gateway. Preserve earlier evidence as historical and repeat affected checks on the actual candidate.

This change covers the production Compose configuration, PostgreSQL provisioning, Django settings, gateway policy, deployment tests and operator instructions. Hosting stays portable. Staff MFA belongs to the access provider. Existing application controls, design system and Storybook examples supply regression coverage. Findings 4–9 have separate remediation paths.

**Parallel implementation.** No prerequisite change is known. This change owns `compose.production.yaml`, `deployment/`, production settings and logging under `backend/config/`, relevant backend tests, `testing/deployment/` and the deployment section of `README.md`. Agree on the host, credential and proxy contracts first. Database provisioning and gateway work can then proceed independently. One integrator owns Compose and shared settings. Coordinate README edits with `refine-tasting-view-tabs`, which owns the UI documentation. Both that change and `extend-selected-wheel-segments` own their frontend work and can use the existing API contracts.

`redesign-tasting-sign-in` owns the provider UI, session adapter and browser journeys. Its `account-access` delta adds provider entry points. This change owns production transport, callback checks and staff admission. Keep the provider POST, CSRF, local return and retry contracts stable. Coordinate the shared spec merge and verify both entry points through the gateway when the changes meet.
