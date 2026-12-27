# Application identity

## Why

The working name appears in Header and PublicReview. A rename must leave past agreements, user identities and local work intact.

## What Changes

- Move the current public name, origin and contact addresses to a typed public profile.
- Keep legal identity, business fields and copyright attribution independent. Publish only approved fields.
- Preserve the current rendering. Test a second name, secret exclusion, canonical URLs and immutable document inputs.

## Capabilities

### New Capabilities

- `application-identity` — A reusable public profile and stable identity across product renames.

### Modified Capabilities

None.

## Impact

Frontend shell owns `frontend/src/shared/constants/identity.ts`, metadata, `features/shell/components/Header.tsx` and `features/sharing/components/PublicReview.tsx`. Keep the defaults and layout unchanged. No API changes.

**Parallel implementation.** None. Check identical default output and a renamed build.

Coordinate the two brand imports before `publish-legal-information` adds legal links. That worker owns the new links. `complete-production-authentication` owns callback validation. Keep deployment secrets and Czech controls separate.
