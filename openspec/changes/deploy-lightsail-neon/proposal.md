# Proposal

## Why

Tea Taster needs an affordable first launch with automated checks on every pull request. The owner wants the agent to handle setup and operations while retaining personal control of when a tested revision reaches users.

## What Changes

- Preserve the existing strict v2 contract job. Require fresh generated-client, real HTTP, retirement and edge results for the same revision before release.

- Prepare accounts, billing alerts, email, certificate validation and protected automation alongside the remaining application work. Reuse the registered `teawheel.com` at Český hosting. Plan Route 53 for DNS and keep mail at Český hosting. Preserve the existing website until a closed CloudFront distribution and both mail routes are verified.
- Have the implementation agent configure and verify GitHub, AWS, Neon, DNS, OAuth, monitoring and recovery through authorized tools. Defer the billed Lightsail node until private testing is near. Provider setup ends with public application access closed and no new application deployment. Deliver working automation and a short operator guide.
- Run the full repeatable test suite, disposable deployment and restore rehearsals, and all three production image builds on pull requests and on `main`. Keep CI isolated from live infrastructure.
- Deploy Next.js, Django/Gunicorn and Nginx together on one **$15/month Amazon Lightsail Container Service Small** (0.5 shared vCPU, 1 GB) node with **Neon Free PostgreSQL 17**. Preserve local Compose. Check the full bill against $15/month hosting and $25/month including domain and extras before incurring charges.
- Remove five-second database polling from production Compose and exclude it from Lightsail. Keep private startup readiness and database-free liveness. Verify Neon can sleep and wake.
- Block publication unless five simultaneous visitors can make an aroma selection within 2.5 seconds at the 75th percentile. Verify mobile and desktop separately with Neon both awake and waking.
- Schedule encrypted, independent database backups and check recovery. Require a verified pre-migration backup of existing data.
- Reserve production changes for the owner. **Prepare release** authorizes deployment to the single production service with public access closed and any maintenance window. **Deploy production** opens traffic only after the owner reviews passing evidence for that exact candidate. Merges, tags, timers and a successful build never deploy.

## Capabilities

### New Capabilities

- `release-automation` covers agent-operated setup, continuous verification, trusted candidate selection and owner-controlled release and rollback.
- `database-recovery` covers independent backups, freshness alerts, restore tests and safe recovery.

### Modified Capabilities

- `application-platform` adds a managed hosting option, external database configuration and database-independent health monitoring. Existing API readiness and access rules remain in force.

## Impact

The observables are CI results, deployment status, operator approvals and service availability during planned maintenance. No product UI or public application API change is planned. Reuse the design system and existing Storybook coverage. `frontend/verification/` owns runner-specific reference selection and continuity evidence. `backend/config/` owns settings, roles, migrations and probes called by setup jobs, Gunicorn and the gateway. Preserve the `tea` feature contracts, same-origin sessions, provider callbacks, staff MFA and browser policy.

**Parallel implementation.** No prerequisite change blocks local work. This change owns `.github/workflows/`, cloud adapters under `deployment/`, new cloud fixtures in `testing/deployment/`, CI reference selection and the operating guide. Agree on the release record and health contracts first. CI, backup and hosting work can then proceed independently. One integrator owns the production probe edit in `compose.production.yaml` and serializes shared settings, gateway, release checker and README edits.

`harden-production-deployment` owns the existing security requirements and production verification tasks 5.3–5.4. Public release depends on their verified outcomes for this candidate, without requiring archival first. This change supplies cloud evidence without changing those tasks. Use the integrated Czech and v2 fixtures. Coordinate release controls with `verify-public-launch-readiness` and preserve the wheel assertions from `extend-selected-wheel-segments`. Establish CI references against an agreed clean revision and serialize shared fixture edits.

### Handoff from the launch changes

Develop CI, the closed hosting profile and isolated recovery fixtures in parallel. Use the [launch scope](../verify-public-launch-readiness/coverage.md) and [implementation order](../verify-public-launch-readiness/parallel-plan.md) to review the combined revision before producing a release artifact. Preview notices are suitable for CI only. Repeat affected checks on the final integrated revision. Keep public access closed through private verification until the owner authorizes publication of that exact candidate. No archive is required for this decision.
