# Make social sign-in providers recognizable

## Why

Tea Taster colors all three provider symbols green. This obscures familiar brand cues and conflicts with [Google's sign-in guidance](https://developers.google.com/identity/branding-guidelines). Both guest entry points share one control, so one design-system change can correct them together.

## What Changes

- Adopt **A · Round icons**, revision 1, selected on 27 December 2026 in `pages-prototypes-social-sign-in--a`. Keep the three equally prominent white circles, each with a fine boundary and a single official provider mark. See the [desktop and phone views](design.md#selected-design).
- Use Google's supplied light icon button, the primary Facebook logo and the black GitHub Invertocat. Load all three locally. Record the source, terms and review status for each.
- Keep Google, Facebook and GitHub in that order. Preserve localized accessible names, hover and focus tooltips, visible keyboard focus and at least 44 × 44 CSS pixel targets.
- Use the shared control in the paper chooser and guest tasting Details. Preserve notices, offline recovery, direct sign-in and the guest draft. Verify permanent Storybook examples and both gateway journeys before retiring the temporary study.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `atomic-components` changes the shared provider icon actions requirement to distinguish the visible circular button face from its transparent outer hit target.

## Impact

The design system owns `frontend/src/design-system/molecules/forms/ProviderActions/`, the local artwork, component documentation and its stories. The account feature keeps `SignInOptions` and its sign-in lifecycle. Tasting consumes the same control. The public `label`, `onSelect` and `SignInProvider` contracts stay stable. No OAuth, server, API, flag, credential, font or package change is needed.

**Parallel implementation.** No known prerequisite change blocks local work. This change owns provider visuals, their assertions, and the sign-in entries in `docs/ip-audit.md` and `THIRD_PARTY_NOTICES.md`. Coordinate those entries with `protect-proprietary-source-code` and the separate favicon edit. Serialize any edits to the shared guest stories or account browser tests with their current owners. The following work can proceed independently.

- `publish-legal-information` owns the notice links and their placement. Keep its legal flow unchanged.
- `complete-production-authentication` and `harden-production-deployment` own provider configuration, callbacks and production proof. Local visuals use existing mock flows.
- `verify-public-launch-readiness` owns the combined release decision and evidence. A successful design review leaves provider approval and production verification outstanding.
