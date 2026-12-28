# Design

## Context

The existing administration site requires active staff superusers and the production gateway has a separate staff admission check. The session projects this as the admin role. Wheel versions are immutable. Free alternatives come from current publications, while the three premium examples are static assets.

## Goals / Non-Goals

Allow only administrators to change what appears for new selection. Keep the existing default action, version history, public privacy boundary and release flag. Do not introduce subscription logic, another role or an administrator API outside the protected route.

## Decisions

### Selected interaction

[A · Immediate switches, desktop](visuals/desktop.png) and [phone](visuals/phone.png), revision 1. The source checkout is `/Users/Andrii/Code/Pet/tea-wheel-d28/integration`. Keep `pages-prototypes-wheel-availability--a`, `frontend/stories/WheelAvailabilityPrototype.stories.tsx` and its exclusive `frontend/stories/WheelAvailabilityPrototype/` fixtures until comparing production. The list shows names, illustrations, states, default protection, picker count and status. Switch one row immediately. Set another enabled free wheel as default before switching off the previous one. Preserve the administration navigation.

### Ownership and transactions

The wheels feature stores enabled state per wheel, independent of publication. Persist visibility of each fixed premium example on the singleton Head. Existing choices start visible. The same lock order as publication serializes default changes and availability changes. Select the current default from the same catalog snapshot as its alternatives. Reject invalid or disabled defaults. Repeated commands set a desired value explicitly. Do not mutate historical versions or gate draft saves on visibility.

Serve the page and its CSRF-protected form through WheelAdmin and the existing site permission check under /admin/. Use a standalone design-system entry with local assets in the web build. No credentials or catalog data belong in the static bundle. Display current values from server-authorized input and preserve ordinary Django editing and publication. Exercise anonymous, member, staff-only and superuser requests including forged writes.

### Client contract and organization

Add optional preview identifiers to the current wheel representation. Keep the feature aliases derived from the generated contract. Provide current and pinned cases, including empty previews, old responses, invalid identifiers and private historical detail. Rebuild validators and types together. Run strict api:verify on disposable services during integration and against the final source.

Use typed rows and named callbacks to keep controls readable. Explicit desired state and server feedback keep writes predictable. Keep presentation and gallery accessibility together in the design system and data handling in their owning features. Separate draft membership from current offers to minimize coupling. Refresh on picker open and reconnect, without replacing the draft tree. Keep the shared sample viewer aligned with the available subset. Ignore stale responses after a draft or session change.

## Risks / Trade-offs

- Availability is a merchandising decision. A disabled edition remains retrievable for existing work. An older client can retain a cached menu. Refresh the supported picker without invalidating offline work.
- Deployment must serve the administration assets alongside the Django page. Verify the gateway and production build. Preserve the staff gate on both reads and writes.
- Restore defaults by re-enabling wheels. No destructive data migration is needed. Compare the permanent control and gallery stories in English, Ukrainian and Czech before retiring the study.
