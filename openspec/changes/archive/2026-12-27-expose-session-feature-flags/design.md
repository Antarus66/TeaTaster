# Design

## Context

The account provider loads discovery and already handles focus, sign-out, broadcast updates and response ordering. Public results bypass that provider. Django owns Optimizely configuration and the session UUID.

## Goals / Non-Goals

Provide a typed flag decision to React without a new client dependency, personal tracking, change to visual states or an extra request. Leave every existing product feature and premium grant unchanged.

## Decisions

- Accounts publishes a fixed boolean shape through SessionSerializer for v2_session. The allowlist stays on the server. Guest decisions use a constant subject. Authenticated decisions reuse the existing UUID lookup. No new writes, locks, queries or cookie identifiers. Preserve no-store and the current 503 response when an identity is missing.
- Optimizely evaluates locally. Allow an explicit static datafile in development to exercise the real SDK through the gateway with no account. Production continues to read the optional mounted SDK key alone.
- Readability and predictability favor a named useFeatureFlag hook returning a boolean. Only literal true enables it. A failed refresh forces flags off even when draft recovery retains the previous session. Session invalidation clears flags. Keep the existing refresh sequence guard.
- Cohesion and coupling favor the account provider over independent state. Derive keys from the generated Session type and export through the account entry. Shell and pages pass booleans to other features. No additional effects or persistence. Keep readSession and readSessionV2 outputs tied to their negotiated and JSON contracts.
- Treat the new object as optional to consumers during rollout. Require a boolean when present. Independently validate present, absent and malformed examples in both media. Assert guest and member values through strict npm run api:verify with default configuration and a local SDK datafile.

## Risks / Trade-offs

- A shared guest subject gives guests one rollout cohort. It avoids per-visitor tracking.
- Decisions update on successful session reads, so an open tab can lag a remote rule edit. Refresh on focus or explicitly. Flags never authorize protected actions.
- Preserve the existing design system and Storybook output. The provider changes data only. Test its lifecycle with a nonvisual consumer and existing visual and browser suites.

## Migration Plan

Deploy the additive session response and matching generated client together. Omit development overrides in production. Disable the rule or remove the optional key to turn decisions off. Existing clients can ignore the extra field.
