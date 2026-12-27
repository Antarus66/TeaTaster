# Design

## Context

The session endpoint and the management command are the two consumers. Django evaluates a flag with the application identity UUID or a single guest key. React reads the accepted session. The operator owns vendor registration.

## Goals / Non-Goals

Isolate the provider, publish one shared list of browser keys, and support real SDK evaluation without credentials. Preserve all UI, access rules, entitlement checks and session response variants. No model change or new browser dependency.

## Decisions

- Keep credentials, SDK configuration and file support behind one LaunchDarkly factory. Use the OpenFeature boolean API with a false default and stable targeting key. Start the remote client lazily per process after Gunicorn forks. Background startup keeps network latency out of the session. Disable event and diagnostic delivery. The management command can wait briefly and distinguishes failed evaluation from a false result.
- Use an explicit allowlist in config/flag_keys.py to drive both the account serializer and session evaluation. No new query, transaction or lock on data. Keep the existing private cache policy and CSRF behavior. No feature grants access.
- Generate FEATURE_FLAGS from the browser boolean schema with the existing atomic publication step. This avoids shared filesystem mounts between separate frontend and backend builds. Keep independent expected names and malformed fixtures in verification. The existing readSession return type and FeatureFlag union stay derived from the session contract.
- Readability comes from named constants. Predictability comes from a false fallback. Cohesion keeps keys with the flag policy and account lifecycle in the account provider. Coupling stays limited to the public account interface and generated constants. No new React effects or storage. Existing design system and Storybook states remain unchanged.

## Risks / Trade-offs

The official Python OpenFeature provider is pre-1.0. Pin versions and test startup, shutdown, failures and live update semantics locally. Remote keys are environment-specific. The debug file takes precedence and is ignored in production. Disable the optional provider by removing its key and recreating the API. Test both representations with strict npm run api:verify using isolated stacks and no personal credentials.
