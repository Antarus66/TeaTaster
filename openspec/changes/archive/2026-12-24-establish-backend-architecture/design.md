# Design

## Context

See the [proposal](proposal.md) and [acceptance criteria](specs/backend-architecture-verification/spec.md). The [system design](../../../architecture.md) covers runtime and data contracts. The [roadmap](../../../roadmap.md) ends with sharing. Neither document assigns Python modules to features.

At `4e258406b4abc115227e2259398ab947a5edc74b`, ten models share one app and nine migrations. The [tasting API (original `tea/tastings.py`)](../../../../backend/tea/features/tastings) combines reads, writes and validation. [Sharing (original `tea/sharing.py`)](../../../../backend/tea/features/sharing) imports a validation mixin from [teas (original `tea/teas.py`)](../../../../backend/tea/features/collection). The [URL module](../../../../backend/config/urls.py) contains a readiness serializer and a database probe.

An isolated run passed 38 Django tests. Its OpenAPI file contains 23 operations. These local observations help cross-check the reference. Reproduce them from source during Apply. A clean checkout must work without the ignored files in `test-results/`.

## Goals / Non-Goals

**Goals**

- Give a new contributor one place to find a feature, its tests and its contracts.
- Enforce placement, import direction, style and compatibility before the first move.
- Allow independent work on documentation, instructions, style, boundaries and runtime checks.

**Non-goals**

- Leave application files, tests, imports, migrations, data, public behavior and deployment unchanged.
- Create no feature directories, placeholder layers, custom skills, command permissions or remote CI services.
- Defer source cleanup, strict enforcement by default and the full application review to the refactor.

## Decisions

### 1. Keep one app and group code by feature

Place the following target in the backend section of `openspec/architecture.md`. Label it as the target until the refactor finishes. Each Python package includes `__init__.py`. The tree omits these files for brevity.

```text
backend/
  AGENTS.md   pyproject.toml   manage.py   requirements.txt   Dockerfile
  config/
    settings.py   urls.py   health.py   asgi.py   wsgi.py
    database.py   deployment.py   ingress.py   private_cache.py
    probe.py   production.py   redaction.py
  tea/
    apps.py   models.py   admin.py   urls.py   site.py
    features/
      accounts/
        models.py   serializers.py   views.py   adapters.py   urls.py   tests/
      collection/
        models.py   serializers.py   views.py   urls.py   tests/
      wheels/
        models.py   serializers.py   views.py   urls.py   admin.py   tests/
        services.py   snapshots.py   seeding.py
      tastings/
        models.py   serializers.py   views.py   urls.py
        services.py   queries.py   validators.py
        tests/
          test_models.py   test_serializers.py   test_services.py
          test_queries.py   test_history.py   test_api.py
        trash/
          serializers.py   services.py   views.py   urls.py   tests/
      sharing/
        models.py   serializers.py   views.py   urls.py
        services.py   queries.py   tests/
    common/
      serializers.py   fields.py   pagination.py   permissions.py   tests/
    management/commands/seed_wheel.py
    migrations/
    seed/
    tests/
      fixtures.py   test_private_api.py   test_admin.py
  templates/admin/
```

Global layer directories scatter related edits. Separate Django apps introduce new migration boundaries. Feature packages keep related changes together and retain the `tea` label. Reconsider a separate app when a domain needs independent migrations, reuse or a separate lifecycle.

| Feature | Existing source | Model ownership and work |
| --- | --- | --- |
| Accounts | `identity.py` | `Identity`, OAuth adapters, session and logout |
| Collection | `teas.py` | `Tea`, `TeaType`, edits and archiving |
| Wheels | `catalog.py`, `wheels.py` | `CatalogNode`, `Head`, `WheelVersion`, publication, seed and snapshot traversal |
| Tastings | `tastings.py` | `Tasting`, `ObservationGroup`, `Pick`, saves, history and corrections |
| Tasting trash | `trash.py` | Trash, restore and purge of IDs the owner selects. No separate model. |
| Sharing | `sharing.py` | `ShareLink`, consent, revisions, revocation and public reads |

Keep settings, middleware, readiness and deployment in `config/`. Move readiness logic to `health.py` during the refactor. Keep the existing probe client separate. Route project URLs through `tea.urls` to feature URL modules. Preserve paths, route names and provider callbacks.

Reserve the app root for initialization, app configuration, model discovery, admin registration, the custom site and URL composition. Preserve Django command and migration discovery. Import feature models explicitly in `tea.models`. Preserve the callable at `tea.models.share_token` for [migration 0007](../../../../backend/tea/migrations/0007_sharelink.py). Register feature admins through `tea.admin`. Keep `tea.site.TeaAdminConfig` and the configured social adapter importable. Preserve seed paths when the catalog reader moves.

### 2. Assign one owner to each responsibility

| Module | Responsibility |
| --- | --- |
| `urls.py`, `views.py` | Route requests through URL modules. Let views enforce access, call operations and select HTTP responses. Keep OpenAPI annotations with views. |
| `serializers.py`, `fields.py` | Parse input. Check its shape. Define explicit output fields. |
| `validators.py`, `permissions.py` | Use validators for business rules. Use permissions for access. |
| `services.py` | Use functions with explicit inputs for workflows, row locks and atomic writes. Return business results. |
| `queries.py` | Encapsulate complex reads, owner filters, history aggregation and related data loading. |
| `models.py` | Define relationships, constraints, entity behavior and reusable querysets. |
| `types.py`, `exceptions.py` | Define internal types and feature errors when needed. |
| `admin.py`, `adapters.py` | Keep admin configuration separate from provider adapters. |
| `tests/` | Keep tests with the feature. Put shared fixtures and integration tests in `tea/tests/`. |

Use DRF generic views and the ORM for simple operations. Add a layer only for real work. Split a large module by responsibility, for example `serializers/submission.py` and `serializers/history.py`. Preserve its public imports. Avoid empty modules, generic utility collections and mandatory repository wrappers.

Move shared validation, pagination and owner policies to `common/` only after multiple features need them. Keep features independent of other features' views. Expose narrow functions, models, queries or representations for legitimate reuse.

Use these examples to check dependency direction. Each arrow points to a dependency.

```text
tastings.trash --> sharing --> tastings --> collection
tastings.trash --> tastings
tastings --> wheels

views --> serializers --> validators
views --> services --> queries --> models
```

Treat trash as a distinct node. Keep services free of request and response objects. Keep models independent of API code. Trash can call sharing to revoke a link inside the same transaction. Sharing can read tasting data. The tasting core must never import trash or sharing. Route subfeatures from the app URL module. Use lazy model references where necessary. Keep public fields independent of private output.

Check these rules in review and behavioral tests. Static imports alone cannot prove them.

- Preserve the owner lock and draft fingerprint. Check replay before full validation. Keep the original receipt and the 200, 201 and 409 outcomes.
- Save the inline tea, tasting, groups and picks atomically. Preserve immutable observations, historical colors, pinned versions and live tea corrections.
- Keep owner isolation, signed cursors, bounded purge, CSRF, cache rules and admin access. Preserve history filters, pagination and query counts.
- Revoke a link during trash. Keep restored tastings private. Preserve revision checks, explicit note consent and anonymous response fields.
- Preserve the [browser fixture](../../../../testing/mock_wsgi.py) and [deployment fixture](../../../../testing/deployment/application.py) imports until their consumers migrate together. Keep seed and publication tests repeatable.

### 3. Give agents one reference and short instructions

Use `AGENTS.md` to direct backend work to `backend/AGENTS.md` and the architecture section. Use the heading `Backend architecture` and the anchor `#backend-architecture`. Keep the full explanation in the architecture document. Use short, active sentences with one instruction each. Keep existing UI rules intact.

| Stage | Expected instructions |
| --- | --- |
| Explore | Identify the owning feature and existing contracts. |
| Propose | Name affected packages, callers and external contracts. |
| Design | Describe import direction, transactions, ownership and compatibility. |
| Tasks | Identify prerequisites, exclusive paths, tests and integration checks. |
| Apply | Run the backend command. Record findings, exceptions and gaps. |
| Archive | Review evidence against scenarios. Record remaining allowances and their removal conditions. |

Use OpenSpec project context for discovery. Use artifact rules for planning. Use operation guidance for Apply and Archive. Guidance alone cannot enforce a check. Make the command mandatory in agent instructions. Keep the same path for developers. Document each exception with its owner, scope, reason, evidence and removal condition.

### 4. Define the Python policy

Use Python 3.12 and a pinned development version of Ruff. Keep the pin under `testing/backend/`. Keep runtime requirements unchanged. Set the target to `py312` and the width to 88 in `backend/pyproject.toml`. Use four spaces. Wrap comments and docstrings at 72 characters. The 88-character limit is a project choice within [PEP 8](https://peps.python.org/pep-0008/#maximum-line-length).

Enable `E`, `W`, `F`, `I`, `N`, `B`, `UP` and `DJ`. Check long lines explicitly. Resolve formatter conflicts individually. Document narrow exclusions. Exclude generated migrations from style checks only. Include configuration, commands, tests and the harness itself.

Use lowercase package names, snake_case functions and modules, CapWords classes and uppercase constants. Use explicit imports and the full `serializers` name. Review role suffixes such as `TastingSubmissionSerializer`, `TastingDetailView`, `TastingPermission` and `StrictFieldsMixin`. Prefer `save_tasting` and `get_active_tastings` to ambiguous verbs. Check generated schema names before renaming a serializer.

### 5. Freeze interfaces before parallel work

Run `python3 testing/backend/verify.py` from the repository root. Support `--strict` for a run without allowances. Use the same command and setup in every document. All harness paths below start at `testing/backend/`.

| Owner | Interface | Independent check |
| --- | --- | --- |
| Integrator | `contracts.py` defines a finding and a stage result. `verify.py` combines results. | Test one success, one finding and one unavailable stage. |
| Architecture | Backend section in `openspec/architecture.md` | Trace a save, history read and trash operation through the target tree. |
| Instructions | Both agent files and `openspec/config.yaml` | Inspect the effective instructions and preserve UI scope. |
| Style | `style.py` exposes `check(root)` | Run pinned Ruff on small valid and invalid files. |
| Boundaries | `boundaries.py` exposes `check(root)` | Parse package fixtures without importing Django. |
| Compatibility | `compatibility.py` exposes `check(root, reference)` | Test comparisons on disposable inputs and run the isolated stack. |

Pass the repository path as `root` and the reference directory as `reference`. Report paths relative to `root`. Return an ordered list of stage results. Each result names the stage, outcome, diagnostics and findings. Use `pass`, `fail` or `blocked`. Each finding includes the path, rule, optional line, correction and stable identity. Sort by stage, path, position and rule. A failed stage can carry source findings or a tool error. Apply allowances only to style and boundary findings. Only the integrator applies allowances and writes combined evidence.

### 6. Check boundaries and limit legacy allowances

Parse Python syntax to resolve absolute, relative, aliased and function-local imports. Check packages and single modules alike. Include new untracked source files. Reject unexpected root files or packages, shared imports of features, cross-feature imports of views, and cycles between business packages. Reject API imports from models and HTTP dependencies in services or queries. Restrict serializer and view definitions to their respective layers. Exempt routing and registration only for their declared roles. Report dynamic dependencies for review. Test both valid and invalid examples.

Record original findings in `reference/legacy.json` with the source revision and tool versions. Match the repository path, rule, offending syntax or source text and occurrence count. Match formatting by exact file content. Reject replacement findings even when counts match. Never allow a whole directory, a rule family or a new file. Report obsolete entries. Remove them with the fix. Never refresh the reference during a check.

Default mode accepts exact legacy findings only. Strict mode ignores the allowance list. Both modes fail on new findings, incomplete stages, malformed references or compatibility failures. A reviewed contract change requires an explicit reference diff and its specification. Never adjust a reference solely to pass a check.

### 7. Preserve behavior evidence

Use an isolated Compose project and PostgreSQL volume for each run. Build the current backend from the worktree. Run only the database and backend jobs from the base Compose file. Avoid host ports and local secrets. Clean only resources from that run, including after failure.

1. Replay migrations from an empty database. Run `seed_wheel` twice. Compare seed identities and the published version.
2. Run `manage.py check`. Run `manage.py makemigrations --check --dry-run`. Compare the migration inventory and historical file contents.
3. Run `manage.py test` against PostgreSQL. Record test identities, counts, failures and skips. Investigate missing coverage even when totals match.
4. Run `manage.py spectacular --validate --fail-on-warn`. Compare parsed schemas with stable mapping order. Preserve array order, component names, operation IDs, fields and authentication.
5. Keep a sanitized reference with revision, versions, commands, migration inventory, test inventory and schema. Keep raw logs outside Git.
6. Index existing scenarios by capability, requirement and scenario. Record the evidence source, revision, result and gap. Default to unverified without evidence.

The original 17 specifications contain 396 scenario headings. A missing result in this inventory limits the coverage claim. Only a missing required check blocks the command. Recompute the inventory before each comparison. Track the harness separately. The later refactor owns full coverage across PostgreSQL, browser journeys, frontend checks, visual references and manual review. Include applicable changes since the reference. Report staging gaps separately. OpenSpec validation checks document structure only.

## Risks / Trade-offs

- A module move can hide a regression. Compare behavior, imports, migration history and generated contracts independently.
- Static checks can miss runtime imports or infer the wrong owner. Keep positive fixtures and manual review for ambiguous cases.
- A shared baseline can conceal concurrent edits. Give the integrator sole control of reference files. Stop on unexplained differences from the reference revision.
- Full checks require Docker. Report unavailable stages explicitly. Never substitute the developer's running database.

## Migration Plan

1. Check the original revision. Test the shared result contract.
2. Run groups 2 through 6 independently. Use separate fixture directories and disposable resources.
3. Integrate the command. Review each legacy allowance. Test both modes on clean and failing inputs.
4. Retain the harness separately from the later refactor. Remove each allowance with its corresponding fix. Make strict mode the default after cleanup.
5. To roll back the harness, revert only its instructions, configuration, tooling and references. No database rollback is necessary.
