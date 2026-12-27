from copy import deepcopy
from unittest import TestCase

import v2_contract as contract


class VersionTests(TestCase):
    def test_exact_inventory(self):
        old = "/api/v1/session/"
        legacy = {("get", old)}
        paths = {old: ["get"]}
        for method, path in contract.OPERATIONS:
            paths.setdefault(path, []).append(method)
        self.assertTrue(contract.complete(paths, legacy))
        for route in paths:
            incomplete = paths.copy()
            del incomplete[route]
            self.assertFalse(contract.complete(incomplete, legacy))
        for route in ("/api/v2/extra/", "/api/v3/wheels/current/"):
            self.assertFalse(contract.complete(paths | {route: ["get"]}, legacy))

    def test_problem_media(self):
        responses = {
            status: {
                "content": {m: {} for m in contract.resource_contract.media_set(media)},
                "headers": {"Vary": {}},
            }
            for status, media in contract.WHEEL_RESPONSES.items()
        }
        self.assertTrue(contract.wheel_contract({"responses": responses}))
        responses["404"] = {"content": {"application/json": {}}}
        self.assertFalse(contract.wheel_contract({"responses": responses}))

    def test_exact_components(self):
        baseline = {"paths": {}, "components": {"schemas": {}}}
        candidate = contract.expected_schema(baseline)
        components = deepcopy(candidate["components"]["schemas"])
        self.assertIsNone(contract.verify_additions(baseline, candidate, components))
        candidate["components"]["schemas"]["Problem"]["required"].clear()
        self.assertEqual(
            contract.verify_additions(baseline, candidate, components),
            "component Problem",
        )
