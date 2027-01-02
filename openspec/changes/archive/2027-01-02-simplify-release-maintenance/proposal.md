## Why

Every ten seconds the release repeats a full CloudFront inspection and public probe while Lightsail replaces the service. Visitors see an empty error during the wait. We can reduce these calls and explain the interruption without adding infrastructure.

## What Changes

- Verify closure immediately before each replacement or rollback and after the expected version becomes active. Keep polling Lightsail and checking ownership, deadlines and exclusions during the wait.
- Serve the approved Tea break revision 1, Storybook `pages-prototypes-maintenance--b`. Show the steaming cup, an estimate of about ten minutes and a manual **Try again** action during planned maintenance.
- Keep HTTP 503 and preserve machine responses, private checks, recovery and reopening safeguards. Keep the existing single dispatch.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `one-click-production-release` — define when to verify maintenance and what visitors receive during a planned interruption.

## Impact

The viewer function needs a separate reviewed update. Release code changes require a new reviewed hash. No database, email, application API or service topology changes.

**Parallel implementation.** No known prerequisites. This change owns the wait loop in
`deployment/hosted{,_service}.py`, the maintenance response in `deployment/edge/`,
their deployment tests, shared visual assets and maintenance stories. The release
loop and visual work can proceed independently. Serialize overlapping edge and
release edits with `deploy-lightsail-neon` (routing and infrastructure) and
`harden-production-deployment` (access controls). Their admission rules stay intact.
