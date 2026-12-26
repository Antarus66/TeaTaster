import copy
import unittest
from unittest.mock import patch

import compatibility
import http_contract
import verify


class HttpContractTests(unittest.TestCase):
    def setUp(self):
        self.schema = compatibility.read_json(verify.REFERENCE / "schema.json")
        self.before = {
            "routes": list(range(112)),
            "reverse": list(range(6)),
            "requests": [None] * 178
            + [
                {"status": 400, "body": {"error": "bad"}, "cookies": "Secure"},
                {"headers": {"Allow": "GET"}, "body": {"name": "Old"}},
            ],
            "database": {str(key): [] for key in range(10)},
            "operations": [
                [method, path]
                for path, methods in self.schema["paths"].items()
                for method in methods
            ],
        }

    def test_exact_or_mutated(self):
        self.assertEqual(
            http_contract.compare(self.before, self.before, self.schema).outcome, "pass"
        )
        for area, key, update in [
            ("requests", -2, {"body": {"error": "new"}}),
            ("requests", -2, {"status": 403}),
            ("requests", -2, {"cookies": "HttpOnly"}),
            ("requests", -1, {"headers": {"Allow": "PUT"}}),
            ("requests", -1, {"body": {"name": "Old", "other": 1}}),
            ("requests", -1, {"body": {"name": "New"}}),
        ]:
            with self.subTest(update=update):
                changed = copy.deepcopy(self.before)
                changed[area][key].update(update)
                stage = http_contract.compare(self.before, changed, self.schema)
                self.assertEqual(stage.outcome, "fail")
        for section in self.before:
            with self.subTest(section=section):
                changed = {**self.before, section: []}
                self.assertEqual(
                    http_contract.compare(self.before, changed, self.schema).outcome,
                    "fail",
                )

    def test_partial_or_missing_comparison_blocks_acceptance(self):
        self.before["operations"].pop()
        self.assertEqual(
            http_contract.compare(self.before, self.before, self.schema).outcome, "fail"
        )
        with patch("compatibility.original", side_effect=OSError("private")):
            (stage,) = http_contract.check(verify.ROOT, verify.REFERENCE)
            self.assertEqual(stage.outcome, "blocked")
            self.assertNotIn("private", repr(stage))
        without_http = [
            verify.Stage(name, "pass") for name in verify.REQUIRED if name != "http"
        ]
        self.assertFalse(verify.report(without_http, {}, False)[0])

    def test_v1_delta_does_not_authorize_unrelated_changes(self):
        import czech_contract
        import v1_contract

        expected = v1_contract.expected_schema(
            czech_contract.expected_schema(self.schema)
        )
        share = "/api/v1/tastings/{id}/share/"
        wheel = "/api/v1/wheels/current/"
        for change in (
            lambda doc: doc["paths"].pop(wheel),
            lambda doc: doc["paths"].update({"/unexpected/": {}}),
            lambda doc: doc["paths"][share]["post"]["responses"]["200"].pop("headers"),
            lambda doc: doc["paths"][share]["post"]["responses"].pop("412"),
            lambda doc: doc["components"]["schemas"]["WheelNode"]["properties"].update(
                {"owner": {"type": "string"}}
            ),
            lambda doc: doc["components"]["schemas"]["PatchedConsentRequest"].pop(
                "required"
            ),
        ):
            candidate = copy.deepcopy(expected)
            change(candidate)
            self.assertTrue(
                http_contract.compatibility.changed_path(expected, candidate)
            )
