import copy
import unittest

import compatibility
import czech_contract
import verify


class ExtensionTests(unittest.TestCase):
    def test_only_declared_response_changes(self):
        old = compatibility.read_json(verify.REFERENCE / "schema.json")
        expected = czech_contract.expected_schema(old)
        self.assertNotEqual(old, expected)
        for key in ("paths", "components"):
            candidate = copy.deepcopy(expected)
            candidate[key]["extra"] = {}
            self.assertTrue(compatibility.changed_path(expected, candidate))

    def test_historical_name_or_permission_drift_fails(self):
        source = {"id": "1", "kind": "leaf", "en": "Lemon", "ua": "Лимон"}
        expected = czech_contract.enrich(source, {"1": "Citron"})
        self.assertEqual(expected, source | {"cs": "Citron"})
        for change in ({"en": "Peel"}, {"cs": "Kůra"}, {"owner": 1}):
            self.assertTrue(compatibility.changed_path(expected, expected | change))
        request = {"status": 403, "headers": {"Allow": "GET"}}
        for change in ({"status": 200}, {"headers": {"Allow": "POST"}}):
            self.assertTrue(compatibility.changed_path(request, request | change))
