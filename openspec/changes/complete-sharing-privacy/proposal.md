# Shared link protection

## Why

The app already supports private tastings and revocation. A shared URL still requires protection against indexing, accidental disclosure and abuse.

## What Changes

- Verify note visibility, irreversible revocation, redaction, caching and referrer protections. Exclude shared responses from indexing.
- Allow an authorized administrator to disable one specific grant without modifying the private tasting.
- Implement a reporting mechanism only if the service has a confirmed legal duty. Keep speculative reporting interfaces out of scope.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tasting-sharing` — Add narrowly authorized administrative withdrawal and safe public delivery while retaining owner control.

## Impact

Sharing owns `backend/tea/features/sharing/`, an administrative command and share-specific headers in `deployment/gateway/`. Keep the public representation unchanged. Verify owner and public reads through real requests.

**Parallel implementation.** None. Existing grant locking and owner checks are available.

Coordinate the gateway template with `verify-public-launch-readiness` and `harden-production-deployment`. Preserve the integrated multilingual v2 projection and strong sharing tags. Keep administrative withdrawal separate from owner PATCH and anonymous reads. `publish-legal-information` owns visible explanations.
