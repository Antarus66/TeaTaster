# Backend module boundaries

Run `python3 testing/backend/verify.py` from the repository root.
See the [setup](README.md) and [backend architecture](../../openspec/architecture.md#backend-architecture).
The boundary stage parses Python files in `backend/tea/` and `backend/config/`.
It includes untracked files. It does not import the application.

## Placement

- **APP_ROOT**. Keep only `__init__.py`, `apps.py`, `models.py`, `admin.py`, `site.py` and `urls.py` at the app root.
  Keep Python packages under `features/`, `common/`, `management/`, `migrations/` and `tests/`.
  Leave seed assets in `tea/seed/`.
- **REGISTRY**. Keep model discovery, admin registration and URL composition in their respective root modules.
  Import the matching feature layer. Move functions and classes to their features.
  Re-export the historical callable `tea.models.share_token`.
- **LAYER**. Choose a package under `tea/features/`. Use one module or package per necessary role.
  Common roles include `admin`, `exceptions`, `fields`, `pagination`, `permissions`, `serializers`, `tests`, `types` and `validators`.
  Use `tea/common/` only for technical code with multiple consumers.
  Feature packages can also use `adapters`, `models`, `queries`, `seeding`, `services`, `snapshots`, `urls` and `views`.
  Put trash under `features/tastings/trash/`. Apply the feature rules there.
- **DEFINITION**. Put serializers in `serializers`. Put views and viewsets in `views`.
  Put Django models in feature `models` modules.
  The check recognizes base class names, local subclasses and common view decorators.
  Review custom decorators, mixins and indirect inheritance separately.

## Imports

The check resolves absolute and relative imports, aliases and imports inside functions.
Use the same rules in a layer package and its submodules.

| Rule | Correction |
| --- | --- |
| SHARED | Remove feature and model registry imports from common code. Pass the necessary inputs. |
| HTTP | Keep HTTP libraries, DRF and API layers outside models, queries and services. Translate errors in views. |
| MODEL | Keep service and query calls outside models. |
| DISCOVERY | Use feature models or lazy relationships in model definitions. Avoid the app registry here. |
| FEATURE_VIEW | Use public representations or functions instead of another feature's views and URLs. |
| TASTING_CORE | Call tasting queries from sharing or trash. Never reverse this dependency. |
| CYCLE | Follow the reported import chain. Remove a dependency. Repeat the check for additional cycles. |
| DYNAMIC | Review each dynamic dependency. Replace loader calls with explicit imports. |
| IMPORT | Correct relative imports that traverse above the package root. |
| SYNTAX | Correct the Python syntax at the reported location. |

The graph treats `tastings.trash` as a separate feature.
It permits `tastings.trash → sharing → tastings → collection` and `tastings → wheels`.
Test modules can exercise multiple features. Their imports do not form runtime edges.
The check reports calls to `__import__`, `importlib.import_module` and Django's `import_string`.
Review settings strings, URL includes, re-exports and runtime assignments separately.

## Review a finding

Read the path, optional source line, rule and correction.
File placement depends on the path. Declarations depend on the kind, name and misplaced role.
Import findings depend on the statement syntax and resolved target.
The check counts each occurrence separately. Moving a line alone preserves its identity.
The stage reports every finding. Only the verification command processes legacy records.

Run the boundary fixtures from the root.

```sh
PYTHONPATH=testing/backend python3 -m unittest discover -s testing/backend/tests -p test_boundaries.py
```
