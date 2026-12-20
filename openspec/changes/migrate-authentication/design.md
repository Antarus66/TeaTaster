# Design

## Context

pages/api/auth/[...nextauth].ts configures three providers without a persistent account adapter. LoginControls and ProfileMenu use next-auth/react. See the [proposal](proposal.md) and [behavior contract](specs/account-access/spec.md).

## Goals / Non-Goals

**Goals**

Establish one authoritative account ID for owner-scoped APIs and drafts.

**Non-Goals**

Password enrollment, account deletion and extra roles are deferred.

## Decisions

1. Use Django sessions and django-allauth social providers. Match provider plus provider subject uniquely. Avoid implicit cross-provider merges by email. Return a stable opaque user ID, display name, image and role through GET /api/v1/session/. Resolve guest explicitly, separate from loading or network errors.

2. Use same-origin provider redirects, verified callback state and allowlisted return paths. Require CSRF validation for unsafe cookie requests including logout. Keep session cookies HttpOnly and secure in production. Expose account state through a React provider to existing header components. Reserve Django Admin for active administrators with full permissions, including later private record models. Filter ordinary DRF querysets by request user.

## Risks / Trade-offs

Existing NextAuth sessions cannot identify Django users → require a fresh provider login. Expired sessions during Save → preserve draft state and resume only under the matching account.

## Migration Plan

Register new callbacks per environment before switching the gateway and removing NextAuth dependencies. Smoke-test all providers with test accounts or controlled mocks. Roll back routes and UI together, retaining Django identities.
