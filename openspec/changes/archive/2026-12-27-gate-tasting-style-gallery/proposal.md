# Proposal

## Why

Keep Classic available while the Style picker is disabled. A release switch must hide the entire picker for live tastings and private reviews, including premium accounts, without changing saved data or the profile tabs.

## What Changes

- Publish the default-off `tasting_styles` decision from Django through the current session. Use the existing OpenFeature provider and shared constants.
- Use the selected Storybook layout from `pages-prototypes-style-flag--live` and `pages-prototypes-style-flag--saved`, revision `55d37d9d7ab81cd9882c29c5d2c002210499e40f`. Omit the gallery slot, return to Classic and keep the three view controls. On restores existing style choices subject to the separate account entitlement.
- Reuse the design system and add permanent Storybook and gateway coverage. Keep the LaunchDarkly server flag off in Test and Production.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `api-resources` adds a compatible release decision to session discovery.
- `tasting-styles` conditions the gallery on that decision.

## Impact

Accounts owns GET and HEAD /api/v2/session/ in backend/tea/features/accounts. The shell reads the public account interface and supplies the existing ProfileHeaderScope. LiveWorkspace and OwnerReview retain their contracts. Strict npm run api:verify will cover both media with both states. No new endpoints, permissions, persistence or browser SDK. Keep one working tree and implement in sequence because API generation, shared test fixtures, shell and catalog verification overlap.
