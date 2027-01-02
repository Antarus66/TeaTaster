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
| HTTP | Keep HTTP libraries, routing, DRF and API layers outside models, queries, services, validators and snapshots. Translate domain errors in views. |
| MODEL | Keep service and query calls outside models. |
| DISCOVERY | Use direct feature model imports or lazy relationships. Reserve `tea.models` for discovery, historical imports and external probes. |
| QUERY_SERVICE | Call write services from the workflow owner. Keep queries independent of services. |
| QUERY_WRITE | Move ORM mutations into a service. Pass a scoped queryset into a read helper. |
| SNAPSHOT_DB | Pass rows or a pinned snapshot to the builder and readers. Leave Django models, queries, services and database access with the caller. |
| OUTPUT_INPUT | Keep submission-only validation out of result serializers. Share neutral fields and use independent input and output classes. |
| FEATURE_EDGE | Remove the undeclared dependency, even if it creates no cycle. |
| FEATURE_INTERFACE | Use only the listed public symbols from the permitted layer. |
| FEATURE_PRIVATE | Keep underscore-prefixed modules and helpers inside their feature. |
| FEATURE_VIEW | Use public representations or functions instead of another feature's views and URLs. |
| TASTING_CORE | Call tasting queries from sharing or trash. Never reverse this dependency. |
| CYCLE | Follow the reported import chain. Remove a dependency. Repeat the check for additional cycles. |
| DYNAMIC | Review each dynamic dependency. Replace loader calls with explicit imports. |
| IMPORT | Correct relative imports that traverse above the package root. |
| SYNTAX | Correct the Python syntax at the reported location. |

## Direct feature dependencies

Paths in the table are relative to `tea.features`. Each row permits just the named
symbols. `tastings.trash` is separate from the tasting core. Collection and wheels have no outgoing cross-feature dependencies.
Account sessions read membership decisions. Membership services use the user identity relation for locking.
Test modules can exercise multiple features without creating runtime edges.

| Caller | Provider | Allowed symbols |
| --- | --- | --- |
| accounts | memberships | `queries.get_membership`, `serializers.MembershipSerializer` |
| accounts.data | memberships | `models.MembershipGrant` |
| memberships | accounts.terms | `queries.needs_acceptance`, `queries.receipts_for` |
| tastings | memberships | `queries.has_benefit` |
| tastings | collection | `models.Tea`, `serializers.TeaSerializer` |
| tastings | wheels | `models.WheelVersion`, `queries.published_wheels`, `queries.translation_rows`, `serializers.WheelSerializer`, `serializers.AromaChoiceSerializer`, `serializers.WheelEditionSerializer`, `snapshots.iter_colored_leaves`, `snapshots.iter_leaf_eligibility` |
| sharing | tastings | `models.Tasting`, `queries.active_tastings`, `queries.with_tasting_details`, `services.locked_tastings`, `serializers.ObservationGroupSerializer` |
| sharing public serializers | collection | `models.Tea` |
| sharing public serializers | wheels | `models.WheelVersion` |
| tastings.trash | tastings | `models.Tasting`, `queries.active_tastings`, `services.locked_tastings`, `serializers.TastingSummarySerializer` |
| tastings.trash | sharing | `services.revoke_locked_link` |
| accounts.password | accounts | `services.issue_password_proof`, `services.session_provider` |
| accounts | accounts.terms | `adapters.pending_registration`, `adapters.start_registration`, `queries.first_password_review`, `snapshots.Notice`, `snapshots.notice`, `snapshots.current_terms` |

In sharing, `from ..tastings import queries as reads` permits
`reads.active_tastings(user)`. It gives no access to `reads._filter_dates`.
The sharing serializer layer uses the tea and wheel models to list public fields
explicitly. Review that field list and the owner's consent rules at runtime.
Document a new edge in the architecture and add passing and failing fixtures
before extending `INTERFACES` in [boundaries.py](boundaries.py).

## Read and output rules

The query check follows Django managers, filtered querysets and assignments.
For example, after `rows = Order.objects.filter(active=True)`,
`rows.filter(pk=1).update(active=False)` is a write. Updating a local dictionary
or a single dictionary from `rows.values("id").first()` is allowed.
Check custom managers, callables and aliases passed between functions manually.
Validation in feature models can still use the ORM. Wheel snapshot readers
operate only on supplied data.

The tasting serializer package exports both inputs and results. Its submission
module owns pick and intensity validation. Other serializer modules can share
field declarations without importing submission or the domain submission validators.
The check also detects observation output inheriting local validation methods.
Check the OpenAPI schemas, parsing errors, owner fields and public output separately.

The check reports calls to `__import__`, `importlib.import_module` and Django's `import_string`.
Review settings strings, URL includes, lazy relations, re-exports and runtime assignments separately.

## Review a finding

Read the path, optional source line, rule and correction.
File placement depends on the path. Declarations depend on the kind, name and misplaced role.
Import findings depend on the statement syntax and resolved target.
Qualified access and mutation findings use the member reference or call site.
An import can violate multiple rules, including a cycle and a prohibited direction.
The check counts each occurrence separately. Moving a line alone preserves its identity.
The stage reports every finding. The verification command rejects every finding.

Run the boundary fixtures from the root.

```sh
PYTHONPATH=testing/backend python3 -m unittest discover -s testing/backend/tests -p test_boundaries.py
```

## Account deletion

The account data service calls `accounts.services.expire_owner_sessions`
inside the locked erasure transaction. Only the account service reads
authentication session fields and deletes the challenge and proof markers.
The data service cannot import marker helpers. The two-device export proof
and erasure test verifies the boundary and rollback tests protect other owners.
