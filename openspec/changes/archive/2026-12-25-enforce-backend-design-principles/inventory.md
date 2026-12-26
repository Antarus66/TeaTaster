# Source inventory

The detection revision includes 144 Python files outside migration history. Filesystem discovery, the design checker and Git including untracked sources agree. Each row belongs to the corresponding [review area](review.md). The nine historical migrations and their package initializer are protected separately, along with four seed JSON files and the reference and relocation inputs in the [verification record](verification.md).

| Directory | Python files |
| --- | --- |
| backend/config | __init__.py, asgi.py, database.py, deployment.py, health.py, ingress.py, private_cache.py, probe.py, production.py, redaction.py, serializers.py, settings.py, urls.py, views.py, wsgi.py |
| backend | manage.py |
| backend/tea | __init__.py, admin.py, apps.py, models.py, site.py, urls.py |
| backend/tea/common | __init__.py, admin.py, pagination.py, permissions.py, serializers.py |
| backend/tea/common/tests | __init__.py, test_inputs.py |
| backend/tea/features | __init__.py |
| backend/tea/features/accounts | __init__.py, adapters.py, models.py, serializers.py, urls.py, views.py |
| backend/tea/features/accounts/tests | __init__.py, test_access.py, test_callbacks.py, test_providers.py, test_session.py |
| backend/tea/features/collection | __init__.py, admin.py, models.py, serializers.py, urls.py, views.py |
| backend/tea/features/collection/tests | __init__.py, test_api.py, test_references.py, test_serializers.py |
| backend/tea/features/sharing | __init__.py, models.py, queries.py, serializers.py, services.py, urls.py, views.py |
| backend/tea/features/sharing/tests | __init__.py, test_contract.py, test_lifecycle.py, test_public.py, test_services.py |
| backend/tea/features/tastings | __init__.py, admin.py, exceptions.py, fields.py, models.py, queries.py, services.py, urls.py, validators.py, views.py |
| backend/tea/features/tastings/serializers | __init__.py, detail.py, history.py, metadata.py, submission.py |
| backend/tea/features/tastings/tests | __init__.py, test_detail.py, test_history.py, test_models.py, test_queries.py, test_replay.py, test_save.py, test_serializers.py, test_services.py, test_submission.py |
| backend/tea/features/tastings/trash | __init__.py, queries.py, serializers.py, services.py, urls.py, views.py |
| backend/tea/features/tastings/trash/tests | __init__.py, test_contract.py, test_moves.py, test_purge.py |
| backend/tea/features/wheels | __init__.py, admin.py, models.py, seeding.py, serializers.py, services.py, snapshots.py, urls.py, views.py |
| backend/tea/features/wheels/tests | __init__.py, test_admin.py, test_models.py, test_seeding.py, test_services.py, test_snapshots.py, test_views.py |
| backend/tea/management/commands | seed_wheel.py |
| backend/tea/tests | __init__.py, fixtures.py, test_admin.py, test_contention.py, test_private_api.py, test_registration.py, test_result_contracts.py, test_routes.py |
| testing/backend | boundaries.py, compatibility.py, contracts.py, http_contract.py, http_probe.py, inventory.py, principles.py, runner.py, style.py, upgrade.py, upgrade_probe.py, verify.py |
| testing/backend/tests | test_boundaries.py, test_compatibility.py, test_configuration.py, test_contracts.py, test_http_contract.py, test_inventory.py, test_principles.py, test_style.py, test_verify.py |

## Combined application

At 81b46fd all 144 initial sources remain. The same three inventories found 149 current Python files plus ten files in the frozen migration directory. Reviewed these additions.

| Addition | Caller and review |
| --- | --- |
| backend/config/database_access.py | Migrate and verify_runtime. The grant operation and three effective privilege checks remain independent. |
| backend/config/database_roles.py | Provision only, under its existing session lock. No command dispatch or web imports. |
| backend/config/social.py | Settings, preflight, accounts and ingress. Constants only and safe to import before Django. |
| backend/tea/features/tastings/serializers/observations.py | Shared declarations for metadata, save and output. Submission validation remains outside representation. |
| testing/backend/tests/test_database.py | Seven independent job controls use isolated module substitutes and synthetic values. The real deployment rehearsal checks the same effective contract. |
