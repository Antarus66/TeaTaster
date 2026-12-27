# Backend instructions

Read the [backend architecture](../openspec/architecture.md#backend-architecture).
Follow the [root instructions](../AGENTS.md) for changes that also affect the interface.

## Plan the change

1. Identify the owning feature and affected contracts.
2. List callers, dependencies and shared paths.
3. Identify the access rules, locks and transaction boundaries.
4. Specify tests and evidence for each affected scenario.

Keep one Django app named `tea`. Use `tea/features/<feature>/` for new feature code.
For history, use `tastings/queries.py` for reads. Use `tastings/views.py` for HTTP.
Keep the history tests in `tastings/tests/`. Use `tastings/serializers/history.py` for history representations.
Share technical code only across real consumers. Keep the application root for Django discovery and routing.

## Write readable Python

Use Python 3.12 and PEP 8. Use four spaces. Limit code to 88 characters.
Wrap comments and docstrings at 72 characters. Use explicit imports. Write `serializers` in full.
Use lowercase package names and snake_case modules and functions.
Use CapWords for classes. Use uppercase constants.
Name functions by their action, such as `save_tasting` and `get_active_tastings`.
Use role names such as `TastingSubmissionSerializer`, `TastingDetailView`, `TastingPermission` and `StrictFieldsMixin`.
Check schema names and OPTIONS metadata before renaming classes.

## Check the change

1. Follow the [setup instructions](../testing/backend/README.md).
2. Run `python3 testing/backend/verify.py` from the repository root.
3. Review owner isolation, retries, atomic writes, query counts and rollback.
4. Check private fields, anonymous output, consent, callbacks, CSRF and caching.
5. Check migrations, command discovery, fixtures and the original client.
6. Record results, skips and missing evidence for each affected scenario.

Record the owner, scope, reason, evidence and removal condition for each exception.
Both command modes require zero findings. Keep the legacy list empty.
Check [model discovery](tea/models.py) and [admin registration](tea/admin.py) after a model change.
Run `python3 testing/backend/upgrade.py` to check a model move against populated data.
Stop integration on a missing check or contract difference. Never change expectations to hide a difference.

## Review design decisions

Use the [seven questions and evidence procedure](../testing/backend/README.md#design-review).
Each answer needs a caller and a test or review observation.

- Does each operation have one reason to change?
- Can a supported configuration change in one policy owner?
- Does a substitute preserve inputs, results, errors and side effects?
- Does each consumer depend only on the operations and fields it needs?
- Does application logic remain independent of HTTP and its adapters?
- Do decisions that must change together have one source?
- Is there a simpler design with the same guarantees?

A passing command covers the automated rules. Resolve review findings as well.

## Release flags

Use [the server adapter](config/feature_flags.py) for boolean release
decisions. Use the existing identity UUID or the common guest subject.
Define keys in [flag_keys.py](config/flag_keys.py). Only `BROWSER_FLAGS`
feed the serializer and the browser. Keep LaunchDarkly behind the
[OpenFeature provider factory](config/flag_provider.py).
Keep credentials, rules, targeting attributes and server-only keys private.
Preserve authorization and entitlement checks independently of flags.
Test both session media, guest and member subjects, fallback and local SDK
decisions. See the [integration guide](../docs/feature-flags.md).

## API contracts

For API, serializer, schema, service or validation work, follow the
[Tea Taster API skill](../.agents/skills/tea-taster-api-types/SKILL.md).
Plan a verification task for each affected feature. From `frontend/`, run
`npm run api:generate` and `npm run api:check` against the updated development API.
Require `npm run api:test` and strict real requests through `npm run api:verify`
after regeneration during implementation and again before completion.
Record current evidence for every changed variant. Missing or failing checks block sign-off.
