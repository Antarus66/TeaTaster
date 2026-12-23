# Proposal

## Why

[Security findings 4, 5 and 7](../../../../security_best_practices_report.md#medium-priority) identify public links that owners cannot withdraw, incomplete browser protections and drafts that persist indefinitely on shared devices. Owners need control over what remains visible before wider deployment.

## What Changes

- **BREAKING** Make revoke and trash permanently invalidate a link. Restore keeps the tasting private. Preserve active URLs during migration but omit notes from all public results unless the owner explicitly opts in for that link.
- **BREAKING** Expire ordinary local drafts after 30 days without edits. Offer confirmed manual removal and optional clearing at sign-out while protecting unresolved saves.
- Use the selected Storybook drawer B, revision 1, `pages-prototypes-privacy--b`. Show sharing above local draft controls, with inline confirmation for destructive actions.
- Enforce framing and MIME protections at the gateway. Introduce a report-only content security policy (CSP) with explicit compatibility and enforcement criteria. Keep staging and public rollout pending.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tasting-sharing` — Owner controls, public fields, link validity and revalidation.
- `tasting-history` — Replace Share with Privacy in owner review.
- `tasting-drafts` — Limit local retention and support owner-scoped removal.
- `frontend-compatibility` — Use the responsive privacy drawer for sharing and draft controls.
- `application-platform` — Production browser response protections and staged CSP rollout.

## Impact

Requires a Django migration, updated owner API and public serializer, browser storage migration, English and Ukrainian UI, gateway tests and release guidance. Existing consumers must tolerate absent notes. Update architecture and recovery documentation during Apply.

**Parallel implementation.** No hard prerequisite change is known. This change owns sharing and trash integration in `backend/tea/`, draft persistence and session integration, owner review, privacy stories and frontend response policy. Sharing, draft storage and header tests can proceed independently. Serialize edits to `deployment/gateway/nginx.conf.template` and release guidance with `harden-production-deployment`, which retains ingress, rate controls and staging checks 5.3 and 5.4. Use the existing header tabs and wheel without editing the controls owned by `fix-tasting-tab-hover` and `extend-selected-wheel-segments`. Coordinate shared browser fixtures and visual comparisons through one integration pass.
