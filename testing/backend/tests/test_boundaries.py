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
            "from ...sharing.services import revoke\nfrom ..queries import items",
        )
        self.write(
            "tea/features/sharing/queries.py",
            "from ..tastings.queries import items",
        )
        self.write(
            "tea/features/tastings/serializers.py",
            "from ..collection.serializers import Tea\n"
            "from ..wheels.serializers import Wheel",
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
        findings = self.findings("CYCLE", "TASTING_CORE")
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
        (cycle,) = self.findings("CYCLE")
        self.assertIn("a -> b -> c -> a", cycle.correction)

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
