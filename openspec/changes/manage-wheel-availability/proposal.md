# Manage wheel availability

## Why

Administrators can publish a wheel and choose the default. They need a reversible way to remove an individual choice from the picker without disturbing existing tastings.

## What Changes

- Implement the selected A · Immediate switches, revision 1, `pages-prototypes-wheel-availability--a`. Group free wheels and premium examples. Apply one change immediately and protect the free default.
- Restrict reading and changing the management screen to active staff superusers under the existing Django admin and production staff gateway. Keep the existing account role and permission model.
- Refresh available choices for new selections. Leave previously selected drafts, saves, retries and reviews pinned to their versions. Keep premium examples locked regardless of visibility.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `wheel-catalog` supports administrator changes to availability and protects a usable default.
- `tasting-styles` limits the live picker and sample viewer to available choices.

## Impact

The wheels feature owns the migration, Django administration, services and GET /api/v2/wheels/current/. Tasting uses the existing current read with filtered free alternatives and an optional list of enabled premium samples. Pinned GET /api/v2/wheels/{id}/, submission and historical reads retain their contracts. Regenerate the shared client pair and verify both GET routes with independent examples and strict real requests through npm run api:verify. The design system owns the switches and gallery controls. A scoped administration entry renders inside the existing protected surface. The tasting feature owns refresh and draft isolation.

**Parallel implementation** · Establish the availability policy and API first. The shared controls and server storage have separate ownership. Integrate the admin form and picker after their dependencies. Serialize generated files, gateway checks and prototype cleanup. The other active changes do not own these wheel requirements. Preserve their existing security, authentication and sharing boundaries.
