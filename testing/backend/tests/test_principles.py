import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from textwrap import dedent, indent
from unittest.mock import patch

from principles import check

BODY = """start()
a = 1
b = 2
if b:
    send(a)
return 'private-marker'
"""


def function(name, body=BODY):
    return f"def {name}():\n" + indent(body, "    ")


class PrincipleTests(unittest.TestCase):
    def setUp(self):
        directory = TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)
        self.write("backend/manage.py")
        self.write("testing/backend/verify.py")

    def write(self, name, source=""):
        path = self.root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(dedent(source))
        return path

    def findings(self, *expected):
        (stage,) = check(self.root)
        self.assertEqual(stage.name, "principles")
        self.assertEqual(stage.outcome, "fail" if expected else "pass", stage)
        self.assertCountEqual([item.rule for item in stage.findings], expected)
        self.assertEqual(
            sorted(stage.findings, key=lambda x: x.order), list(stage.findings)
        )
        self.assertNotIn(str(self.root), repr(stage))
        self.assertNotIn("private-marker", repr(stage))
        return stage.findings

    def test_missing_source_roots_block(self):
        for name in ("backend", "testing/backend"):
            path = self.root / name
            moved = path.rename(path.with_suffix(".missing"))
            (stage,) = check(self.root)
            self.assertEqual(stage.outcome, "blocked")
            self.assertIn(name, stage.diagnostics[0])
            self.assertNotIn(str(self.root), stage.diagnostics[0])
            moved.rename(path)

    def test_unreadable_source_blocks_without_raw_error(self):
        with patch.object(
            Path, "read_bytes", side_effect=PermissionError("private-marker")
        ):
            (stage,) = check(self.root)
        self.assertEqual(stage.outcome, "blocked")
        self.assertIn("backend/manage.py", stage.diagnostics[0])
        self.assertNotIn("private-marker", repr(stage))
        self.assertNotIn(str(self.root), repr(stage))

    def test_invalid_syntax_reports_each_path(self):
        paths = ["backend/new/file.py", "testing/backend/tests/test_bad.py"]
        for path in paths:
            self.write(path, "\nif 'private-marker'\n")
        errors = self.findings("SYNTAX", "SYNTAX")
        self.assertEqual([(i.path, i.line) for i in errors], [(p, 2) for p in paths])

    def test_bad_encoding_reports_first_line(self):
        self.write("testing/backend/tests/test_bad.py", "# coding: private-marker")
        (error,) = self.findings("SYNTAX")
        self.assertEqual(error.line, 1)

    def test_top_level_threshold_and_historical_migrations(self):
        four = BODY.split("return")[0]
        self.write("backend/first.py", function("first", "'Documentation'\n" + four))
        self.write("testing/backend/tests/test_other.py", function("other", four))
        original = self.write("backend/tea/migrations/0001.py", function("old"))
        before = original.read_bytes()
        self.write("backend/new.py", function("new", "'One'\n" + BODY))
        self.findings()
        self.write("testing/backend/check.py", function("check", "'Two'\n" + BODY))
        self.findings("DUPLICATE_BODY", "DUPLICATE_BODY")
        self.assertEqual(original.read_bytes(), before)

    def test_method_nested_async_and_reformatted_copy(self):
        self.write("backend/z.py", "class Example:\n" + indent(function("run"), "    "))
        self.write(
            "backend/a.py",
            "def caller():\n" + indent("async " + function("nested"), "    "),
        )
        other = self.write(
            "testing/backend/tests/test_copy.py",
            function("other", BODY.replace("a = 1", "a=1  # Same tree")),
        )
        before = {p: p.read_bytes() for p in self.root.rglob("*.py")}
        copies = self.findings(*["DUPLICATE_BODY"] * 3)
        self.assertEqual(len({item.identity for item in copies}), 1)
        self.assertEqual(
            [(i.path, i.line) for i in copies],
            [
                ("backend/a.py", 2),
                ("backend/z.py", 2),
                ("testing/backend/tests/test_copy.py", 1),
            ],
        )
        self.assertEqual(copies, self.findings(*["DUPLICATE_BODY"] * 3))
        self.assertEqual(before, {p: p.read_bytes() for p in self.root.rglob("*.py")})
        other.write_text("\n\n" + function("renamed"))
        moved = self.findings(*["DUPLICATE_BODY"] * 3)
        self.assertEqual(copies[-1].key, moved[-1].key)
        self.assertEqual(moved[-1].line, 3)

    def test_move_and_similarities_are_independent(self):
        path = self.write("backend/original.py", function("original"))
        self.findings()
        path.rename(self.root / "backend/moved.py")
        self.write(
            "backend/variants.py",
            function("literal", BODY.replace("a = 1", "a = 2"))
            + function("identifier", BODY.replace("send", "publish"))
            + function("control", BODY.replace("if b", "while b"))
            + function("order", BODY.replace("a = 1\nb = 2", "b = 2\na = 1"))
            + function("add", "return False\n")
            + function("delete", "return False\n")
            + "PAGE = 100\nPURGE = 100\n"
            + "class A: value = Field()\nclass B: value = Field()",
        )
        with patch("principles.fingerprint", return_value="collision"):
            self.findings()

    def test_distinct_production_consumers_only(self):
        self.write(
            "backend/tea/common/fields.py", "def page(): pass\ndef _support(): pass"
        )
        self.write("backend/tea/common/tests/fixtures.py", "def fixture(): pass")
        use = "from tea.common.fields import page as load\nload()"
        self.write("backend/tea/features/wheels/tests/test_page.py", use)
        self.write("backend/tea/features/accounts/test_page.py", use)
        self.write("backend/tea/features/sharing/tests.py", use)
        self.write("testing/backend/tests/test_page.py", use)
        self.write("backend/tea/features/teas/views.py", "import tea.common.fields")
        (unused,) = self.findings("COMMON_CONSUMERS")
        self.assertEqual(unused.line, 1)
        self.write("backend/tea/features/tastings/views.py", use)
        self.write("backend/tea/features/tastings/queries.py", use)
        (single,) = self.findings("COMMON_CONSUMERS")
        self.assertIn("tastings", single.correction)
        self.write(
            "backend/tea/features/tastings/trash/views.py",
            "import tea.common.fields as fields\nfields.page()",
        )
        self.findings()

    def test_local_aliases_do_not_leak_between_functions(self):
        self.write("backend/tea/common/fields.py", "def page(): pass")
        self.write("backend/tea/common/pagination.py", "def cursor(): pass")
        source = """
            def pages():
                import tea.common.fields as helper
                return helper.page()
            def cursors():
                import tea.common.pagination as helper
                return helper.cursor()
        """
        self.write("backend/tea/features/collection/views.py", source)
        self.write("backend/tea/features/tastings/trash/views.py", source)
        self.findings()

    def test_explicit_reexports_and_shared_helper_chains(self):
        self.write(
            "backend/tea/common/fields.py",
            "class Field: pass\nclass Other: pass",
        )
        self.write(
            "backend/tea/common/serializers.py",
            """
            from .fields import Field as Base, Other
            def _build():
                return Base()
            def serialize():
                return _build()
            def another():
                return Other()
            """,
        )
        self.write(
            "backend/tea/common/__init__.py",
            "from .serializers import serialize as output",
        )
        self.write(
            "backend/tea/features/collection/views.py",
            "from ...common import output as show\nshow()",
        )
        self.write(
            "backend/tea/features/wheels/views.py",
            "def call():\n    from tea import common as c\n    return c.output()",
        )
        other, another = self.findings("COMMON_CONSUMERS", "COMMON_CONSUMERS")
        self.assertEqual((other.line, another.line), (2, 7))

    def test_provider_inventory_excludes_bindings_and_independent_tests(self):
        providers = "PROVIDERS = ('github', 'google', 'facebook')"
        self.write("backend/config/settings.py", providers)
        self.write("backend/config/production.py", "PROVIDERS = base.PROVIDERS")
        self.write(
            "backend/tea/features/accounts/urls.py",
            "CALLBACKS = {'github': github, 'google': google, 'facebook': facebook}",
        )
        self.write("backend/tea/tests/fixtures.py", providers)
        self.write("testing/backend/check.py", providers)
        self.findings()
        self.write("backend/config/deployment.py", "PROVIDERS: tuple = ('github',)")
        self.findings("PROVIDER_INVENTORY", "PROVIDER_INVENTORY")

    def test_github_selection_excludes_host_check(self):
        decision = "provider == 'github' and settings.LOCAL_GITHUB_CALLBACK"
        self.write(
            "backend/tea/features/accounts/urls.py",
            f"adapter = local if {decision} else callback",
        )
        self.write(
            "backend/tea/features/accounts/adapters.py",
            "if settings.LOCAL_GITHUB_CALLBACK "
            "and request.get_host() == 'localhost:8080': pass",
        )
        self.write(
            "backend/tea/features/accounts/tests/test_login.py", f"if {decision}: pass"
        )
        self.findings()
        self.write(
            "backend/tea/features/accounts/views.py",
            "if settings.LOCAL_GITHUB_CALLBACK and 'github' == provider: pass",
        )
        self.findings("GITHUB_SELECTION", "GITHUB_SELECTION")

    def test_fresh_revision_sites_exclude_model_and_persistence(self):
        self.write(
            "backend/tea/features/tastings/models.py",
            "share_revision = models.UUIDField(default=uuid.uuid4, editable=False)",
        )
        self.write(
            "backend/tea/features/sharing/services.py",
            """
            from uuid import uuid4 as generate
            def rotate(tasting):
                tasting.share_revision = generate()
                tasting.save(update_fields=['share_revision'])
            """,
        )
        self.write(
            "backend/tea/features/tastings/trash/services.py",
            """
            tasting.share_revision = existing_revision
            tasting.save(update_fields=['deleted_at', 'share_revision'])
            unrelated = uuid.uuid4()
            """,
        )
        self.write(
            "backend/tea/features/sharing/tests/test_grants.py",
            "tasting.share_revision = uuid4()",
        )
        self.findings()
        self.write(
            "backend/tea/features/sharing/views.py",
            "import uuid as ids\ntasting.share_revision = ids.uuid4()",
        )
        self.findings("SHARE_REVISION", "SHARE_REVISION")
        self.write(
            "backend/tea/features/tastings/trash/queries.py",
            "rows.update(share_revision=uuid.uuid4())",
        )
        self.findings(*["SHARE_REVISION"] * 3)
