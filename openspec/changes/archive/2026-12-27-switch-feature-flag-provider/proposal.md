# Proposal

## Why

Tea Taster needs a free hosted dashboard and a way to change vendors without editing session consumers. The former provider's registration required a billing account. Flag keys must have one reviewed source across Python and TypeScript.

## What Changes

- Replace the Optimizely runtime, files and deployment credential with the LaunchDarkly server provider for OpenFeature. Keep remote evaluation data and credentials off the browser and disable event delivery.
- Use one Python constants file to declare published keys. Generate typed shared frontend constants from the API contract.
- Preserve the session payload, probe name, fallback, access checks and React interface. Provide a deterministic local development fixture and a strict management command.
- Update agent instructions, configuration and operator instructions. The owner handles LaunchDarkly registration. No visible UI or interaction changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `feature-flags` specifies a replaceable provider and shared keys.

## Impact

Accounts owns GET and HEAD /api/v2/session/ in backend/tea/features/accounts. The command and session use config.feature_flags. API deployment and development Compose pass the server credential. The account feature consumes the existing session and exports its hook. API generation adds shared constants to the schema and validator publication. Strict npm run api:verify will check both media for guests and members while enabled and disabled. Use one checkout in sequence because the contract, generated outputs and tests overlap.
