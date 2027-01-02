# Production sign-in

## Why

The application uses Google, Facebook and GitHub. Each production integration needs minimal permissions, controlled callbacks and a working deletion path.

## What Changes

- Give GitHub, Google and Facebook independent release flags. Enable only GitHub for the first production release. Keep Facebook and Google off until each passes registration and verification. Provide a direct, anonymous link to the deletion instructions for Meta. Keep all three available for local checks.
- Check canonical origins, provider-specific permissions, credentials, data fields and token lifetime. Preserve development adapters.
- Publish the correct provider-facing URLs through configuration. Supply deletion instructions or a verified callback when a provider requires it.
- Verify sign-in, cancellation, reauthentication, sign-out and deletion across the configured providers.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `account-access` — Verify minimal provider data, environment separation and provider deletion requirements.

## Impact

Accounts owns `backend/config/social.py`, provider settings, `accounts/adapters.py`, provider callback validation and provider tests. Keep POST `/accounts/{provider}/login/`, callbacks and v2 session discovery compatible. Preserve read-only GET and HEAD and end the current session through the offered DELETE action. Verify the account session and sign-out via strict `npm run api:verify`.

**Parallel implementation.** None for isolated configuration and callback tests. Live verification requires real public documents, enabled credentials and a production candidate with public access closed.

Serialize provider settings with `verify-public-launch-readiness` and `deploy-lightsail-neon`. Coordinate the adapter boundary with `implement-legal-document-acceptance`. `implement-account-data-management` owns the deletion service. Avoid new entry controls or separate erasure logic.
