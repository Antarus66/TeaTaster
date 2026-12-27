# Proposal

## Why

Django already evaluates Optimizely release flags. React needs the same decisions without learning the SDK key or making a second request.

## What Changes

- Include an explicit list of boolean decisions in both successful v2 session representations. Start with `tea_taster_probe`.
- Expose a typed React hook that follows session refresh, identity changes and logout. Keep the existing screens, access rules and guest storage unchanged.
- Document development, verification and the rules for future flag changes in the agent guides and feature flag guide.

## Capabilities

### New Capabilities

- `feature-flags` defines server evaluation, privacy and the browser lifecycle for release decisions.

### Modified Capabilities

- `api-resources` extends the current session representation with browser-safe decisions.

## Impact

Accounts owns GET and HEAD /api/v2/session/ and uses config.feature_flags. The frontend account provider and public hook consume the existing discovery data through shared HTTP. Regenerate the paired contract and exercise both success media for guests and members with strict npm run api:verify. No new endpoint, SDK dependency in the browser, page, interaction or design-system variant is needed. Verify existing Storybook coverage and journeys.

Implement serially because the API schema, examples and generated files precede the typed client. Preserve concurrent tasting-style work on these same paths. The user authorized proposal, implementation and archive together.
