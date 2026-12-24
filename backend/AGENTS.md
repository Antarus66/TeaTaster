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
Keep the history tests in `tastings/tests/`. Consult the architecture for current paths during the transition.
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
Remove each resolved legacy entry with its fix. Never expand the allowance list.
Stop integration on a missing check or contract difference. Never change expectations to hide a difference.
