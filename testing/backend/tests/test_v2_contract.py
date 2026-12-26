from unittest import TestCase

import v2_contract as contract


class VersionTests(TestCase):
    def test_exact_inventory(self):
        old = "/api/v1/session/"
        legacy = {("get", old)}
        paths = {old: ["get"], **{path: ["get"] for _, path in contract.OPERATIONS}}
        self.assertTrue(contract.complete(paths, legacy))
        for route in paths:
            incomplete = paths.copy()
            del incomplete[route]
            self.assertFalse(contract.complete(incomplete, legacy))
        for route in ("/api/v2/extra/", "/api/v3/wheels/current/"):
            self.assertFalse(contract.complete(paths | {route: ["get"]}, legacy))

    def test_problem_media(self):
        responses = {
            status: {"content": {media: {}}}
            for status, media in contract.WHEEL_RESPONSES.items()
        }
        self.assertTrue(contract.wheel_contract({"responses": responses}))
        responses["404"] = {"content": {"application/json": {}}}
        self.assertFalse(contract.wheel_contract({"responses": responses}))

    def test_exact_components(self):
        baseline = {"components": {"schemas": {}}, "paths": {}}
        responses = {
            status: {"content": {media: {}}}
            for status, media in contract.WHEEL_RESPONSES.items()
        }
        candidate = {
            "components": {"schemas": {"Problem": {"required": ["status"]}}},
            "paths": {
                path: {method: {"responses": responses}}
                for method, path in contract.OPERATIONS
            },
        }
        components = {"Problem": {"required": ["status"]}}
        self.assertIsNone(contract.verify_additions(baseline, candidate, components))
        candidate["components"]["schemas"]["Problem"]["required"].clear()
        self.assertEqual(
            contract.verify_additions(baseline, candidate, components),
            "component Problem",
        )
