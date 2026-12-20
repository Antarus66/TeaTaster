# Design

## Context

The root Pages Router loads the chart client-side. _app wraps every route with NextAuth, translations and React Buddy previews. The image uses standalone output. See the [proposal](proposal.md) and [behavior contract](specs/frontend-compatibility/spec.md).

## Goals / Non-Goals

**Goals**

Give subsequent changes a repeatable production baseline.

**Non-Goals**

Route redesign and authentication migration belong elsewhere.

## Decisions

1. Use a mutually supported stable Node LTS, Next.js, React, TypeScript, MUI and lint toolchain. Check package peer ranges and migration guides at implementation time, pin the resolved image and lockfile, then upgrade in compatible steps. Avoid a simultaneous App Router migration because the session and chart lifecycle already work in pages/.

2. Keep chart imports browser-only. Test the rendered production server with Playwright, plus focused React Testing Library checks for chip removal and language changes. A DOM-only chart mock misses hydration and sizing bugs. Keep dev previews isolated from production bundles.

## Risks / Trade-offs

Older preview or chart packages may depend on obsolete React APIs → verify development previews separately and use compatible adapters. Strict remounts can duplicate SVGs → assert one chart after resize and navigation.

## Migration Plan

Capture the existing viewport behavior first. Update image, standalone output settings and lockfile together. Restore the previous package and image set together if the production smoke test fails.
