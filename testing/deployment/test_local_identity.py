"""Check isolated mock OAuth identity mapping without loading Django."""

import ast
from pathlib import Path
import re
import unittest
from types import SimpleNamespace


SOURCE = Path(__file__).resolve().parents[1] / "mock_wsgi.py"
tree = ast.parse(SOURCE.read_text())
function = next(
    node
    for node in tree.body
    if isinstance(node, ast.FunctionDef) and node.name == "isolated_profile"
)
namespace = {"re": re, "PROVIDERS": {"github": {}, "google": {}}}
legacy = object()
namespace["profile"] = lambda *args, **kwargs: legacy
exec(
    compile(ast.Module(body=[function], type_ignores=[]), str(SOURCE), "exec"),
    namespace,
)
isolated_profile = namespace["isolated_profile"]


def adapter(name):
    provider = SimpleNamespace(id=name)
    provider.sociallogin_from_response = lambda request, data: data
    return SimpleNamespace(get_provider=lambda: provider)


def get(code, name="github"):
    return isolated_profile(
        adapter(name), SimpleNamespace(GET={"code": code}), None, None
    )


class LocalIdentityTests(unittest.TestCase):
    def test_serial_fixture_uses_legacy_profile(self):
        self.assertIs(get("fixture"), legacy)

    def test_separate_cases_and_providers_have_distinct_identifiers(self):
        first = get("fixture-" + "a" * 32)
        second = get("fixture-" + "b" * 32)
        other_provider = get("fixture-" + "a" * 32, "google")
        self.assertNotEqual(first["id"], second["id"])
        self.assertNotEqual(first["email"], other_provider["email"])
        self.assertEqual(first, get("fixture-" + "a" * 32))

    def test_reject_invalid_namespaces_and_providers(self):
        for value in (
            "",
            "fixture-",
            "fixture-" + "A" * 32,
            "fixture-" + "a" * 33,
            "fixture-../../other",
        ):
            with self.subTest(value=value), self.assertRaises(ValueError):
                get(value)
        with self.assertRaises(ValueError):
            get("fixture-" + "a" * 32, "unknown")


if __name__ == "__main__":
    unittest.main()
