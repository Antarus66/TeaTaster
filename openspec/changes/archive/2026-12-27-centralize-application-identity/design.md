# Application identity

## Context

The shell header and the public result currently render literal product names. The private configuration also holds OAuth and deployment secrets.

## Goals / Non-Goals

Keep the first build visually identical. Supply a documented, typed public boundary for new notices. Exclude domain migration, credential rotation and new routes.

## Decisions

### Public profile

Use a readonly `PublicIdentity` value under `frontend/src/shared/constants/`. Require displayName, origin, supportEmail, privacyEmail and operator name. Separate rightsHolder from operator. Supply address, IČO and registry only for an approved business profile. Do not expose residence documents or unrelated personal fields.

Read an explicit allowlist at build time. Validate a canonical HTTPS origin without path, credentials, query or fragment. Allow local origins only for development. Reject missing or example production contacts. Use synthetic values in tests. Check equality with the canonical gateway origin in release preflight. A runtime settings endpoint would add an unnecessary network dependency.

### Frontend review

Readability comes from semantic names and one typed accessor. Predictability comes from identical client and server defaults. Cohesion keeps validation next to configuration. Coupling stays low because Header and PublicReview consume a value without importing each other. Check narrowing before treating unknown build values as strings. Keep the module pure and preserve exact class names.

The notice publisher receives a snapshot of approved placeholders. It resolves every field once before publication. Keep the historic text and digest separate from the current profile. A display change never renames storage keys, cookies, account identifiers, database rows, provider applications, share paths or repository history.

### Compatibility check

Render both existing surfaces and metadata with the existing default, then a second fixture. Verify the default visual boards and the renamed output. Scan browser artifacts for sentinel secrets. Compare the earlier notice fixture byte for byte.

## Risks / Trade-offs

- Untrusted markup → render values as text and validate URL fields.
- Domain changes affect origin-bound storage → handle domain moves separately. A display rename alone requires no migration.

## Migration Plan

Integrate profile validation before consumers. Rebuild the previous profile to roll back. Never rewrite a published document.
