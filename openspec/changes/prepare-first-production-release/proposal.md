# Prepare the first free production release

## Why

The [main run at d41d9aef](https://github.com/Antarus66/TeaTaster/actions/runs/52547606534) failed four jobs. The owner wants to release the existing service and take later features in separate releases. The first release needs one reviewed revision that passes the checks and has verified infrastructure, contacts and effective notices.

## What Changes

- **2.1 CI.** Reconcile the operation inventory, release evidence, database fixtures and registration-through-erasure browser journey against the current product. Preserve negative tests, historical results and recovery guarantees.
- **2.2 Infrastructure.** Use the reviewed deployment package and existing setup plans. Verify protection, billing, provider permissions, database isolation and recovery before enabling release jobs.
- **2.3 Domain and email.** Verify mail continuity, signing and rollback before pointing www at the closed distribution. Keep DNS at Český hosting.
- **2.4 Notices.** Produce a new immutable production version after confirming public details and supplier facts. Bind the reviewed profile and both application builds to the same revision.
- Exclude unfinished features, monetization, redesign, additional environments and changes to operator authority. Keep owner-authored designs out of the release backlog. Retain the existing license and third-party notices.

## Capabilities

### New Capabilities

- `release-regression-coverage` — Keep the release tests and evidence aligned with the current API, published wheel versions and shared results across releases.

### Modified Capabilities

None. The infrastructure, domain and notice steps implement existing requirements.

## Impact

The release integration owner edits `testing/transition/inventory.md`, its test, `testing/deployment/{application.py,free-journey.cjs}`, related deployment tests and the operation inventory in `deployment/release.py`. The accounts feature owns `POST /api/v2/account/terms/dismissals/`. Wheel, tasting and sharing services own the stored versions and public projection. The plan changes no public API, schema, user interface, migration or authorization rule.

**Parallel implementation.** Local CI repairs and read-only fact gathering have no prerequisites. The [deployment plan](../deploy-lightsail-neon/tasks.md) owns workflows, protection, DNS and host changes. [Provider setup](../bind-private-deployment-services/tasks.md) owns the installed packages and account settings after deployment tasks 1.1 and 6.1–6.2. One operator serializes cloud writes. The notice owner can review the three languages in parallel with setup and owns the new snapshot, manifest and approved profile. Verify domain control, contacts and providers before notice approval. Build the approved images in parallel with website routing. Keep DNS and mail checks before private traffic tests.

[Readiness](../verify-public-launch-readiness/tasks.md) owns the final evidence. Coordinate the operation inventory with that owner and serialize generated API files with any concurrent product change. [Hardening](../harden-production-deployment/tasks.md) and [authentication](../complete-production-authentication/tasks.md) consume the same closed candidate. Work on history, styling and 3D interactions can proceed independently. Keep the selected successful main build while unrelated changes land. A replacement needs its own evidence. This plan grants no spending, live access or publication authority.
