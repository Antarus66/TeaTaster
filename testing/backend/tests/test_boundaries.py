import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from boundaries import check


class BoundaryTests(unittest.TestCase):
    def setUp(self):
        directory = TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)

    def write(self, name, source=""):
        path = self.root / "backend" / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(source)
        return path

    def findings(self, *expected):
        (stage,) = check(self.root)
        self.assertEqual(stage.name, "boundaries")
        self.assertEqual(stage.outcome, "fail" if expected else "pass", stage)
        self.assertCountEqual([item.rule for item in stage.findings], expected)
        for item in stage.findings:
            self.assertTrue((self.root / item.path).is_file())
            self.assertTrue(item.correction)
        return stage.findings

    def test_registration_and_valid_layers(self):
        self.write("tea/models.py", "from .features.orders.models import Order")
        self.write("tea/admin.py", "from .features.orders import admin as orders")
        self.write("tea/urls.py", "from tea.features.orders import urls")
        self.write("tea/features/__init__.py")
        self.write("tea/features/orders/__init__.py")
        self.write("tea/features/orders/models.py", "class Order(models.Model): pass")
        self.write(
            "tea/features/orders/serializers/detail.py",
            "class Detail(serializers.Serializer): pass",
        )
        self.write(
            "tea/features/orders/views.py",
            "raise RuntimeError('Never import this module')\n"
            "from .serializers import Detail\n"
            "class OrderView(APIView): pass",
        )
        self.write("tea/common/fields.py")
        self.write("tea/common/admin.py")
        self.write("tea/management/commands/send_orders.py")
        self.write("config/views.py", "@api_view(['GET'])\ndef ready(request): pass")
        self.findings()

    def test_reject_untracked_files_and_packages(self):
        self.write("tea/__init__.py")
        self.findings()
        self.write("tea/order.py")
        self.write("tea/old/__init__.py")
        self.write("tea/features/flat.py")
        self.write("tea/features/orders/misc.py")
        self.write("tea/common/utils/__init__.py")
        findings = self.findings("APP_ROOT", "APP_ROOT", "LAYER", "LAYER", "LAYER")
        self.assertEqual(findings, check(self.root)[0].findings)
        for item in findings:
            if item.rule == "APP_ROOT":
                self.assertIn("tea/features/", item.correction)

    def test_account_and_retention_interfaces(self):
        for caller, imports in {
            "accounts/password": (
                "from tea.features.accounts.services import issue_password_proof",
                "from tea.features.accounts.services import session_provider",
            ),
            "accounts": (
                "from tea.features.accounts.terms.queries import first_password_review",
            ),
            "accounts/data": (
                "from tea.features.accounts.services import expire_owner_sessions",
                "from tea.features.accounts.terms.queries import receipts_for",
                "from tea.features.tastings.services import lock_save_owner",
                "from tea.features.retention.services import record_account_erasure",
            ),
            "tastings/trash": (
                "from tea.features.retention.services import record_tasting_removals",
                "from tea.features.retention.services.policy import deletion_cutoff",
            ),
            "sharing": (
                "from tea.features.retention.services import record_grant_revocation",
            ),
        }.items():
            self.write(f"tea/features/{caller}/services.py", "\n".join(imports))
        self.findings()
        self.write(
            "tea/features/accounts/data/services.py",
            "from tea.features.accounts.services import remove_verification_markers\n"
            "from tea.features.retention.services import deliver_pending",
        )
        self.write(
            "tea/features/sharing/services.py",
            "from tea.features.retention.services import record_account_erasure",
        )
        self.write(
            "tea/features/tastings/trash/services.py",
            "from tea.features.retention.services import reconcile",
        )
        self.write(
            "tea/features/accounts/password/services.py",
            "from tea.features.accounts.services import remove_verification_markers",
        )
        self.findings(*(["FEATURE_INTERFACE"] * 5))

    def test_registries_cannot_replace_the_feature(self):
        self.write("tea/models.py", "class Order(models.Model): pass")
        self.write("tea/admin.py", "from .features.orders.services import save")
        self.write("tea/urls.py", "from .features.orders.views import detail")
        self.findings("REGISTRY", "REGISTRY", "REGISTRY")

    def test_view_and_serializer_placement(self):
        self.write(
            "tea/features/orders/views.py",
            "from rest_framework.serializers import Serializer as Base\n"
            "class Item(Base): pass\n"
            "class Details(Item): pass",
        )
        self.write(
            "tea/features/orders/serializers/__init__.py",
            "from rest_framework import viewsets as sets\n"
            "class Orders(sets.ModelViewSet): pass",
        )
        self.write(
            "config/urls.py",
            "from rest_framework.decorators import api_view as api\n"
            "@api(['GET'])\nasync def ready(request): pass",
        )
        findings = self.findings(*["DEFINITION"] * 4)
        self.assertEqual([item.line for item in findings], [3, 2, 2, 3])
        self.assertIn("views.py", findings[0].correction)
        self.assertIn("serializers.py", findings[-1].correction)

    def test_common_rejects_features_and_model_registry(self):
        self.write(
            "tea/common/permissions.py",
            "import tea.features.accounts as accounts\n"
            "from .. import models\n"
            "from tea import features",
        )
        self.write(
            "tea/common/serializers/base.py",
            "def call():\n    from ...features.accounts import User as Owner",
        )
        self.findings(*["SHARED"] * 4)

    def test_local_alias_and_package_relative_imports(self):
        self.write(
            "tea/features/sharing/views.py",
            "def call():\n    from ..tastings import views as tasting_views",
        )
        self.write(
            "tea/features/sharing/serializers/__init__.py",
            "from ...tastings.views.history import HistoryView as History",
        )
        self.write(
            "tea/features/sharing/urls.py",
            "import tea.features.accounts.views as views",
        )
        findings = self.findings(*["FEATURE_VIEW"] * 3)
        self.assertEqual([item.line for item in findings], [1, 1, 2])

    def test_layer_inversions(self):
        self.write(
            "tea/features/wheels/models.py",
            "from . import serializers as api\n"
            "from tea.models import Identity\n"
            "from .services import publish",
        )
        self.write(
            "tea/features/wheels/services.py",
            "from rest_framework.response import Response\nfrom .views import wheel",
        )
        self.write(
            "tea/features/wheels/queries/read.py",
            "from django import http\nfrom ..serializers import Wheel",
        )
        self.findings("DISCOVERY", "MODEL", *(["HTTP"] * 5))

    def test_tasting_dependencies_and_nested_cycle(self):
        self.write(
            "tea/features/tastings/trash/services.py",
            "from ...sharing.services import revoke_locked_link\n"
            "from ..queries import active_tastings",
        )
        self.write(
            "tea/features/sharing/queries.py",
            "from ..tastings.queries import active_tastings",
        )
        self.write(
            "tea/features/tastings/serializers.py",
            "from ..collection.serializers import TeaSerializer\n"
            "from ..wheels.serializers import WheelSerializer",
        )
        self.write(
            "tea/features/wheels/tests/test_snapshot.py",
            "from ...tastings.queries import items",
        )
        self.findings()
        self.write(
            "tea/features/tastings/queries.py",
            "from .trash.services import revoke",
        )
        findings = self.findings("CYCLE", "TASTING_CORE", "QUERY_SERVICE")
        cycle = next(item for item in findings if item.rule == "CYCLE")
        self.assertIn("tastings.trash", cycle.correction)
        self.assertIn(" -> ", cycle.correction)
        self.assertEqual(cycle.line, 1)

    def test_cycle_between_otherwise_valid_public_interfaces(self):
        for caller, provider in [("a", "b"), ("b", "c"), ("c", "a")]:
            self.write(
                f"tea/features/{caller}/queries.py",
                f"from ..{provider}.models import Item",
            )
        findings = self.findings(
            "CYCLE", "FEATURE_EDGE", "FEATURE_EDGE", "FEATURE_EDGE"
        )
        (cycle,) = [item for item in findings if item.rule == "CYCLE"]
        self.assertIn("a -> b -> c -> a", cycle.correction)

    def test_history_can_read_published_labels_but_not_review_data(self):
        self.write(
            "tea/features/tastings/queries.py",
            "from ..wheels.queries import published_wheels, translation_rows",
        )
        self.write(
            "tea/features/tastings/serializers/history.py",
            "from ...wheels.serializers import AromaChoiceSerializer, "
            "WheelEditionSerializer",
        )
        self.findings()
        self.write(
            "tea/features/tastings/queries.py",
            "from ..wheels.queries import export_review\n"
            "from ..wheels.models import WheelTranslation\n"
            "from ..wheels.services import import_review",
        )
        self.findings(
            "FEATURE_INTERFACE",
            "FEATURE_INTERFACE",
            "FEATURE_INTERFACE",
            "QUERY_SERVICE",
        )

    def test_public_interfaces_are_narrow_and_direct(self):
        self.write(
            "tea/features/tastings/validators.py",
            "from ..wheels.models import WheelVersion\n"
            "from ..wheels.snapshots import iter_leaf_eligibility",
        )
        self.write(
            "tea/features/tastings/queries.py",
            "from ..wheels.snapshots import iter_colored_leaves",
        )
        self.write(
            "tea/features/tastings/services.py", "from ..collection.models import Tea"
        )
        self.write(
            "tea/features/sharing/serializers/public.py",
            "from ...collection.models import Tea\n"
            "from ...wheels.models import WheelVersion\n"
            "from ...tastings.models import Tasting\n"
            "from ...tastings.serializers import ObservationGroupSerializer",
        )
        self.write(
            "tea/features/sharing/queries.py",
            "from ..tastings import queries as reads\n"
            "rows = reads.with_tasting_details(reads.active_tastings(user))",
        )
        self.write(
            "tea/features/sharing/views.py",
            "from ..tastings.services import locked_tastings",
        )
        self.write(
            "tea/features/tastings/trash/services.py",
            "from ..models import Tasting\n"
            "from ..queries import active_tastings\n"
            "from ..services import locked_tastings\n"
            "from ...sharing.services import revoke_locked_link",
        )
        self.write(
            "tea/features/tastings/trash/views.py",
            "from ..serializers import TastingSummarySerializer",
        )
        self.write("tea/features/orders/queries.py", "from .models import Order")
        self.write(
            "tea/features/orders/tests/test_report.py",
            "from ...sharing.views import report\nfrom ...wheels.models import Head",
        )
        self.findings()

    def test_membership_access_stays_one_directional(self):
        self.write(
            "tea/features/accounts/views.py",
            "from ..memberships.queries import get_membership",
        )
        self.write(
            "tea/features/memberships/services.py",
            "from ..accounts.terms.queries import receipts_for, needs_acceptance",
        )
        self.write(
            "tea/features/tastings/validators.py",
            "from ..memberships.queries import has_benefit",
        )
        self.findings()
        self.write(
            "tea/features/memberships/models.py",
            "from ..accounts.models import Identity",
        )
        self.findings("CYCLE", "FEATURE_EDGE")

    def test_acyclic_edges_require_explicit_permission(self):
        for feature in ("accounts", "wheels", "orders"):
            self.write(
                f"tea/features/{feature}/models.py",
                "from ..collection.models import Tea",
            )
        self.findings(*["FEATURE_EDGE"] * 3)

    def test_permissions_are_limited_by_caller_and_symbol(self):
        self.write(
            "tea/features/sharing/services.py",
            "from ..collection.models import Tea\n"
            "from ..wheels.models import WheelVersion\n"
            "from ..tastings.services import save_tasting",
        )
        self.write(
            "tea/features/sharing/serializers.py",
            "from ..collection.models import TeaType\n"
            "from ..tastings.serializers import TastingResultSerializer",
        )
        self.write(
            "tea/features/tastings/trash/services.py",
            "from ...sharing.services import issue_link",
        )
        self.findings(*["FEATURE_INTERFACE"] * 6)

    def test_private_helpers_cannot_cross_features(self):
        self.write(
            "tea/features/tastings/queries.py",
            "from .queries import _filter_dates\n"
            "from . import queries as local\nlocal._historical_choices(rows)",
        )
        self.write(
            "tea/features/sharing/queries.py",
            "from tea.features.tastings.queries import _filter_dates as hidden\n"
            "from ..tastings.queries import _historical_choices\n"
            "def call():\n    from ..tastings.queries import _filter_tastings\n"
            "from ..tastings import queries as q\nq._filter_dates(rows, dates)\n"
            "import tea.features.tastings.queries as reads\n"
            "reads._historical_choices(rows)\n"
            "import tea.features.tastings.queries\n"
            "tea.features.tastings.queries._filter_tastings(rows, filters)\n"
            "from ..tastings.queries._private import reader",
        )
        findings = self.findings(*["FEATURE_PRIVATE"] * 7)
        self.assertEqual([item.line for item in findings], [1, 2, 4, 6, 8, 10, 11])

    def test_module_access_checks_the_symbol_and_nested_feature(self):
        self.write(
            "tea/features/sharing/views.py",
            "from .. import tastings as t\n"
            "t.queries.active_tastings(user).count()\n"
            "t.services.save_tasting(user)\n"
            "t.trash.services.trash_tasting(row)",
        )
        self.write(
            "tea/features/tastings/queries.py",
            "from . import queries as local\nlocal._historical_choices(rows)",
        )
        findings = self.findings("FEATURE_INTERFACE", "FEATURE_EDGE")
        self.assertEqual([item.line for item in findings], [3, 4])

    def test_module_aliases_are_local_to_each_function(self):
        self.write(
            "tea/features/sharing/views.py",
            "from ..tastings import queries as q\n"
            "def one():\n    from . import queries as q\n    q._private()\n"
            "def two(q):\n    q._private()\n"
            "def three():\n    q._private()",
        )
        (finding,) = self.findings("FEATURE_PRIVATE")
        self.assertEqual(finding.line, 8)

    def test_transport_stays_in_the_api(self):
        self.write(
            "tea/features/orders/validators/__init__.py",
            "from .rules import accept\nfrom ..exceptions import InvalidOrder",
        )
        self.write(
            "tea/features/orders/serializers.py",
            "from rest_framework import serializers\nfrom .fields import Amount",
        )
        self.findings()
        self.write(
            "tea/features/orders/validators/rules.py",
            "from rest_framework.response import Response as Reply\n"
            "from .. import serializers\n"
            "def route():\n    from django.urls import reverse",
        )
        self.write(
            "tea/features/orders/snapshots.py",
            "from django import http\nimport rest_framework as api",
        )
        self.findings(*["HTTP"] * 5)

    def test_queries_read_without_writes_or_service_dependencies(self):
        path = "tea/features/orders/queries/read.py"
        source = (
            "from ..models import Order as Row\n"
            "manager = Row.objects\n"
            "rows = manager.filter(active=True).order_by('pk')\n"
            "labels = {}\nlabels.update(rows.values_list('pk', 'name'))\n"
            "def other():\n    rows = {}\n    rows.update(labels)\n"
            "rows.filter(pk=1).exists()\n"
        )
        self.write(path, source)
        self.findings()
        self.write(
            path,
            source + "from .. import services as writes\n"
            "manager.create()\nrows.filter(pk=1).update(active=False)\n"
            "Row.objects.exclude(active=True).delete()\n"
            "manager.bulk_create(items)\nmanager.bulk_update(items, fields)\n"
            "row = rows.get(pk=1)\nrow.save()\n"
            "async def clear():\n    await rows.adelete()",
        )
        findings = self.findings("QUERY_SERVICE", *(["QUERY_WRITE"] * 7))
        self.assertEqual(
            [item.line for item in findings], [10, 11, 12, 13, 14, 15, 17, 19]
        )

    def test_query_projections_allow_dictionary_updates(self):
        path = "tea/features/orders/queries.py"
        source = (
            "rows: QuerySet = Order._default_manager.filter(active=True)\n"
            "items = rows.values('id')\n"
            "for item in items:\n    item.update(label='first')\n"
            "rows.aggregate(total=Count('pk')).update(extra=1)\n"
            "rows.values('id').first().update(extra=1)\n"
        )
        self.write(path, source)
        self.findings()
        self.write(
            path,
            source + "items.update(active=False)\nfor row in rows:\n    row.save()",
        )
        findings = self.findings("QUERY_WRITE", "QUERY_WRITE")
        self.assertEqual([item.line for item in findings], [7, 9])

    def test_snapshot_readers_are_pure(self):
        self.write(
            "tea/features/wheels/models.py",
            "from django.db import models\n"
            "class Wheel(models.Model):\n"
            "    def clean(self):\n        Wheel.objects.filter(active=True).exists()",
        )
        self.write(
            "tea/features/wheels/snapshots/__init__.py",
            "from .tree import build_snapshot",
        )
        self.findings()
        self.write(
            "tea/features/wheels/snapshots/tree.py",
            "from ..models import Wheel as Node\nfrom django import db\n"
            "def leaves():\n    from django.db.models import QuerySet\n"
            "from .. import queries\nfrom ..services import publish",
        )
        self.findings(*["SNAPSHOT_DB"] * 5)

    def test_output_may_share_declarations_without_submission_rules(self):
        path = "tea/features/tastings/serializers/detail.py"
        self.write(
            path,
            "from .observations import ObservationFields\n"
            "class ObservationGroupSerializer(ObservationFields): pass",
        )
        self.findings()
        self.write(
            path,
            "from .submission import ObservationSerializer as Input\n"
            "class ObservationGroupSerializer(Input): pass\n"
            "from ..validators import validate_submission as check",
        )
        findings = self.findings("OUTPUT_INPUT", "OUTPUT_INPUT")
        self.assertEqual([item.line for item in findings], [1, 3])

    def test_private_input_base_cannot_supply_output_validation(self):
        self.write(
            "tea/features/tastings/serializers/observations.py",
            "class _Input(serializers.Serializer):\n"
            "    def validate_picks(self, picks): pass\n"
            "class ObservationGroupSerializer(_Input): pass",
        )
        (finding,) = self.findings("OUTPUT_INPUT")
        self.assertEqual(finding.line, 3)

    def test_registry_cannot_bypass_feature_policy(self):
        self.write("tea/features/accounts/services.py", "from tea.models import Tea")
        self.write(
            "tea/features/accounts/tests/test_user.py", "from tea.models import Tea"
        )
        self.findings("DISCOVERY")

    def test_dynamic_calls_and_syntax_error(self):
        self.write(
            "tea/features/orders/views.py",
            "from importlib import import_module as load\n"
            "import importlib as lib\n"
            "from django.utils.module_loading import import_string\n"
            "load(variable)\nlib.import_module(variable)\n"
            "import_string(variable)\n__import__('tea')",
        )
        self.write("tea/features/orders/models.py", "\nclass Item(")
        findings = self.findings("SYNTAX", *(["DYNAMIC"] * 4))
        self.assertEqual([item.line for item in findings], [2, 4, 5, 6, 7])

    def test_invalid_source_encoding_has_a_valid_location(self):
        self.write("tea/features/orders/queries.py", "# coding: unknown\n")
        (finding,) = self.findings("SYNTAX")
        self.assertEqual(finding.line, 1)

    def test_nested_definitions_and_multiple_rules_on_one_import(self):
        self.write(
            "tea/features/tastings/models.py",
            "from ..sharing.views import detail\n"
            "def factory():\n"
            "    class ViewBase(APIView): pass\n"
            "    class Child(ViewBase): pass",
        )
        findings = self.findings(
            "HTTP", "FEATURE_VIEW", "TASTING_CORE", "DEFINITION", "DEFINITION"
        )
        self.assertEqual([item.line for item in findings], [1, 1, 1, 3, 4])

    def test_missing_source_blocks_check(self):
        (stage,) = check(self.root)
        self.assertEqual(stage.outcome, "blocked")

    def test_bad_relative_import_has_a_location(self):
        self.write("tea/common/fields.py", "\nfrom ... import invalid")
        (finding,) = self.findings("IMPORT")
        self.assertEqual(finding.line, 2)

    def test_prohibit_business_layers_in_shared_code(self):
        self.write("tea/common/models.py", "class Order(models.Model): pass")
        self.write("tea/common/views.py", "class Order(APIView): pass")
        self.findings("LAYER", "LAYER")

    def test_identity_tracks_definition_and_occurrences(self):
        name = "tea/features/orders/views.py"
        self.write(name, "class Tea(Strict, Serializer): pass")
        (first,) = self.findings("DEFINITION")
        source = "class Tea(StrictFieldsMixin, Serializer): pass\n"
        self.write(name, "\n" + source * 2)
        second, third = self.findings("DEFINITION", "DEFINITION")
        self.assertEqual(first.key, second.key)
        self.assertEqual(first.key, third.key)
        self.assertNotEqual(first.line, second.line)
        self.write(name, source.replace("Tea", "Replacement"))
        (new,) = self.findings("DEFINITION")
        self.assertNotEqual(first.key, new.key)

    def test_nested_alias_and_decorated_definitions(self):
        self.write(
            "tea/features/sample/queries.py",
            "from django.db.models import Model as Record\n"
            "from django.views.decorators.http import require_GET as read\n"
            "class Entry(Record): pass\n"
            "class Child(Entry): pass\n"
            "def outer():\n"
            "    @read\n"
            "    async def get(): pass\n",
        )
        (stage,) = check(self.root)
        self.assertEqual(
            [x.line for x in stage.findings if x.rule == "DEFINITION"], [3, 4, 7]
        )
